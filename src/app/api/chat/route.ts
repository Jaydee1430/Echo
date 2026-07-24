import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

// We use the official Google Gen AI SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Defining the strict JSON schema that Gemini must adhere to
const feedbackSchema = {
  type: Type.OBJECT,
  properties: {
    userTranscript: {
      type: Type.STRING,
      description: "The word-for-word accurate transcription of the user's turn."
    },
    aiResponse: {
      type: Type.STRING,
      description: "Your spoken response to the user. MUST BE STRUCTURED AS FOLLOWS: If the user made any grammar, vocabulary, or phrasing mistakes in their latest turn, start IMMEDIATELY with a brief, encouraging correction (e.g. 'Quick tip: instead of [mistake], you can say [correction]!'). If their grammar was perfect, start with brief positive reinforcement. THEN, continue seamlessly with your natural conversational reply or follow-up question."
    },
    feedback: {
      type: Type.OBJECT,
      properties: {
        grammarCorrections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              mistake: { type: Type.STRING, description: "The exact phrase where the user made a grammar error." },
              correction: { type: Type.STRING, description: "The corrected phrase." },
              explanation: { type: Type.STRING, description: "A brief, 1-sentence explanation of why it was wrong." }
            },
            required: ["mistake", "correction", "explanation"]
          },
          description: "An array of specific grammar mistakes the user made in their current turn. If none, return an empty array."
        },
        improvedVersion: {
          type: Type.STRING,
          description: "A complete rewrite of the user's turn to sound more native, fluent, and natural."
        },
        vocabulary: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              meaning: { type: Type.STRING }
            },
            required: ["word", "meaning"]
          },
          description: "1-2 suggested advanced vocabulary words or idioms that the user could have used instead."
        },
        focusArea: {
          type: Type.STRING,
          description: "A 1-sentence summary of what the user should focus on improving (e.g. 'Try to use more past tense verbs')."
        },
        scores: {
          type: Type.OBJECT,
          properties: {
            grammar: { type: Type.NUMBER, description: "A score from 1 to 10 for grammar accuracy." },
            fluency: { type: Type.NUMBER, description: "A score from 1 to 10 for fluency and natural expression." }
          },
          required: ["grammar", "fluency"]
        }
      },
      required: ["grammarCorrections", "improvedVersion", "vocabulary", "focusArea", "scores"]
    }
  },
  required: ["userTranscript", "aiResponse", "feedback"]
};

import rateLimit from "@/lib/rate-limit";

const dailyLimiter = rateLimit({
  interval: 24 * 60 * 60 * 1000, // 24 hours
  uniqueTokenPerInterval: 500,
});

const shortLimiter = rateLimit({
  interval: 5 * 60 * 1000, // 5 minutes
  uniqueTokenPerInterval: 500,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { transcript, audioBase64, mimeType = "audio/webm", mode, jobRole, scenario, history = [], userId, cefrLevel: clientCefrLevel } = body;

    // Secure client IP extraction (resilient against X-Forwarded-For header spoofing)
    const rawForwarded = req.headers.get("x-forwarded-for");
    const clientIp = 
      req.headers.get("x-real-ip") ||
      req.headers.get("cf-connecting-ip") ||
      (rawForwarded ? rawForwarded.split(",").pop()?.trim() : null) ||
      "127.0.0.1";

    // Bind rate limit to client IP (prevents bypass via custom userId or spoofed headers)
    const token = clientIp;
    
    try {
      await dailyLimiter.check(100, token); // Max 100 requests per day
    } catch {
      return NextResponse.json({ error: "Daily limit reached. You can only send 100 messages per day on the free tier." }, { status: 429 });
    }

    try {
      await shortLimiter.check(30, token); // Max 30 requests per 5 minutes
    } catch {
      return NextResponse.json({ error: "You are sending messages too fast. Please wait a few minutes before continuing." }, { status: 429 });
    }

    if (!transcript && !audioBase64) {
      return NextResponse.json({ error: "Missing transcript or audio data" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY in environment variables." }, { status: 500 });
    }

    let finalTranscript = transcript || "";

    // STEP 1: Speech-to-Text using Gemini 3.5 Flash Lite
    if (audioBase64) {
      try {
        const sttResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: audioBase64
                  }
                },
                {
                  text: "You are a strict Audio Speech-to-Text Transcriber. Transcribe ONLY the exact spoken English words from the audio. DO NOT answer the user, DO NOT reply to the user, DO NOT act as an AI assistant, and DO NOT output timestamps, timer prompts, or meta-comments. If no clear human speech is heard (e.g. silence, noise, background clicks, or breathing), return EXACTLY the single word: NO_SPEECH."
                }
              ]
            }
          ]
        });

        finalTranscript = sttResponse.text?.trim() || "";
      } catch (sttError: any) {
        console.warn("Speech-to-text with gemini-3.5-flash-lite failed, falling back to gemini-2.5-flash-lite:", sttError);
        const fallbackStt = await ai.models.generateContent({
          model: "gemini-2.5-flash-lite",
          contents: [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: mimeType, data: audioBase64 } },
                { text: "Transcribe what was spoken in this audio word-for-word. If no clear speech, return NO_SPEECH." }
              ]
            }
          ]
        });
        finalTranscript = fallbackStt.text?.trim() || "";
      }
    }

    // Handle empty or NO_SPEECH audio recordings gracefully
    if (!finalTranscript || finalTranscript.toUpperCase().includes("NO_SPEECH") || finalTranscript.trim() === "0:00") {
      return NextResponse.json({
        userTranscript: "(No speech detected)",
        aiResponse: "I couldn't hear you clearly! Please tap the microphone and speak your response out loud.",
        feedback: {
          grammarCorrections: [],
          improvedVersion: "Speak clearly into the microphone.",
          vocabulary: [],
          focusArea: "Ensure your microphone is close and speak clearly.",
          scores: { grammar: 10, fluency: 10 }
        }
      });
    }

    let cefrLevel = clientCefrLevel;
    if (!cefrLevel && userId) {
      try {
        const { getUserProfile } = await import("@/lib/db");
        const profile = await getUserProfile(userId);
        if (profile?.cefrLevel) {
          cefrLevel = profile.cefrLevel;
        }
      } catch (e) {
        console.warn("Skipping server profile lookup due to client SDK permission boundary:", e);
      }
    }

    let cefrPrompt = "";
    if (cefrLevel) {
      if (cefrLevel.includes("Beginner")) {
         cefrPrompt = "\nIMPORTANT: The user is a Beginner (A1/A2) in English. Use very simple vocabulary, short and clear sentences, and avoid complex idioms.";
      } else if (cefrLevel.includes("Intermediate")) {
         cefrPrompt = "\nIMPORTANT: The user is Intermediate (B1/B2) in English. Use everyday conversational English, moderate vocabulary, but keep it natural.";
      } else if (cefrLevel.includes("Advanced")) {
         cefrPrompt = "\nIMPORTANT: The user is Advanced (C1/C2) in English. Speak completely naturally as you would with a native speaker. Use complex idioms, phrasal verbs, and sophisticated vocabulary.";
      }
    }

const systemPrompt = `You are Echo, an expert English speaking coach.
The user is practicing in mode: ${mode}.
${cefrPrompt}
${mode === "Role Play" && scenario
  ? `The user wants to roleplay the following scenario: "${scenario}". You must stay strictly in character and act out this scenario with the user. Keep your responses natural and engaging.`
  : mode === "Job Interview" && jobRole 
  ? `The user is interviewing for the role of: ${jobRole}. You are the hiring manager/interviewer. Ask relevant, challenging interview questions one by one based on their answers.` 
  : `You are having a casual conversation with the user. DO NOT just ask basic preference questions. Instead, steer the conversation to be highly engaging, thought-provoking, and dynamic. 
You should frequently introduce topics such as:
- Current Events & Technology (e.g., Space exploration, environmental issues, AI)
- Opinions & Debates (e.g., Remote work vs office, impact of social media, school uniforms)
- Problem Solving & Hypotheticals (e.g., Winning $1 million, surviving on a deserted island, starting a business)
Ask open-ended questions that force the user to express opinions, support them with reasons, and build spontaneity.`}

RESPONSE FORMATTING RULE (CRITICAL):
Your spoken response ('aiResponse') MUST always follow this 2-part structure:
1. CORRECTION FIRST: If the user made any grammar, vocabulary, or phrasing errors in their latest message, begin your response IMMEDIATELY with a short, friendly correction/tip (e.g., "Quick tip: instead of 'I goes', you can say 'I go'!"). If there were no errors, give a quick word of encouragement (e.g., "Great phrasing!").
2. CONVERSATION REPLY SECOND: Immediately follow up with your natural response, commentary, or next question to keep the conversation flowing seamlessly.

Your goal is twofold:
1. Deliver the correction/tip first, then respond naturally to keep the conversation going.
2. Analyze their latest message for grammar, fluency, and vocabulary, and provide structured feedback. Include finalTranscript as userTranscript.`;

    // STEP 2: Conversation response & feedback using Gemini 3.1 Flash Lite
    const contents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));
    
    contents.push({ role: "user", parts: [{ text: finalTranscript }] });

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: feedbackSchema,
          temperature: 0.7,
        }
      });
    } catch (apiError: any) {
      console.warn("Primary model gemini-3.1-flash-lite failed, falling back to gemini-2.5-flash-lite:", apiError);
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: feedbackSchema,
          temperature: 0.7,
        }
      });
    }

    const jsonText = response.text;
    const data = JSON.parse(jsonText || "{}");
    data.userTranscript = data.userTranscript || finalTranscript;

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate AI response" }, { status: 500 });
  }
}
