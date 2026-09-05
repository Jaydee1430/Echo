import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  MAX_CHAT_BODY_BYTES,
  cefrLevelSchema,
  chatRequestSchema,
  type ChatRequest,
} from "@/lib/api-input";
import {
  ApiSecurityError,
  assertJsonRequest,
  authenticateApiRequest,
  parseJsonRequest,
} from "@/lib/api-security";
import { buildSystemPrompt, feedbackSchema, getScenarioInstruction } from "@/lib/chat-prompt";
import { buildConversationContents } from "@/lib/conversation-content";
import { getAdminFirestore } from "@/lib/firebase-admin";
import {
  enforceRateLimits,
  RateLimitExceededError,
  RateLimitServiceError,
  type RateLimitRule,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

// Server-side overrides let deployments respond to account-specific model retirements.
const PRIMARY_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-3.5-flash-lite";

const CHAT_RATE_LIMITS: readonly RateLimitRule[] = [
  { namespace: "chat-user-daily", scope: "user", limit: 100, windowMs: 24 * 60 * 60 * 1_000 },
  { namespace: "chat-user-burst", scope: "user", limit: 30, windowMs: 5 * 60 * 1_000 },
  { namespace: "chat-ip-daily", scope: "ip", limit: 500, windowMs: 24 * 60 * 60 * 1_000 },
  { namespace: "chat-ip-burst", scope: "ip", limit: 120, windowMs: 5 * 60 * 1_000 },
];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini is not configured.");
  return new GoogleGenAI({ apiKey });
}

function safeErrorDetails(error: unknown): Record<string, string | number> {
  if (!(error instanceof Error)) return { name: "UnknownError" };

  const details: Record<string, string | number> = {
    name: error.name,
    // Provider error messages contain the actionable status but not request credentials.
    message: error.message.slice(0, 1_000),
  };
  const providerError = error as Error & { code?: unknown; status?: unknown };
  if (typeof providerError.code === "string" || typeof providerError.code === "number") {
    details.code = providerError.code;
  }
  if (typeof providerError.status === "string" || typeof providerError.status === "number") {
    details.status = providerError.status;
  }
  return details;
}

async function getCefrLevel(uid: string): Promise<string | null> {
  const profile = await getAdminFirestore().collection("profiles").doc(uid).get();
  const parsed = cefrLevelSchema.safeParse(profile.get("cefrLevel"));
  return parsed.success ? parsed.data : null;
}

async function transcribeAudio(ai: GoogleGenAI, request: ChatRequest): Promise<string> {
  if (!request.audioBase64) return request.transcript ?? "";

  const prompt = "Transcribe only the exact spoken English words. Do not answer the speaker. If no clear human speech is present, return exactly NO_SPEECH.";

  try {
    const response = await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: [{
        role: "user",
        parts: [
          { inlineData: { mimeType: request.mimeType, data: request.audioBase64 } },
          { text: prompt },
        ],
      }],
    });
    return response.text?.trim() ?? "";
  } catch (error) {
    console.warn("Primary speech-to-text model failed; using fallback model.", safeErrorDetails(error));
    const response = await ai.models.generateContent({
      model: FALLBACK_MODEL,
      contents: [{
        role: "user",
        parts: [
          { inlineData: { mimeType: request.mimeType, data: request.audioBase64 } },
          { text: prompt },
        ],
      }],
    });
    return response.text?.trim() ?? "";
  }
}

function noSpeechResponse(): NextResponse {
  return NextResponse.json({
    userTranscript: "(No speech detected)",
    aiResponse: "I couldn't hear you clearly. Please tap the microphone and speak again.",
    feedback: {
      grammarCorrections: [],
      improvedVersion: "Speak clearly into the microphone.",
      vocabulary: [],
      focusArea: "Keep the microphone close and speak clearly.",
      scores: { grammar: 10, fluency: 10 },
    },
  });
}

function securityErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof ApiSecurityError) {
    return NextResponse.json({ error: error.publicMessage }, { status: error.status });
  }

  if (error instanceof RateLimitExceededError) {
    return NextResponse.json(
      { error: "Request limit reached. Please try again later." },
      { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
    );
  }

  if (error instanceof RateLimitServiceError) {
    return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503 });
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const identity = await authenticateApiRequest(request);
    assertJsonRequest(request, MAX_CHAT_BODY_BYTES);
    await enforceRateLimits(CHAT_RATE_LIMITS, identity);

    const body = await parseJsonRequest(request, MAX_CHAT_BODY_BYTES, chatRequestSchema);
    const scenarioInstruction = getScenarioInstruction(body.scenarioId);
    if (body.mode === "Role Play" && !scenarioInstruction) {
      throw new ApiSecurityError(400, "Request payload is invalid.");
    }

    const ai = getGeminiClient();
    const finalTranscript = await transcribeAudio(ai, body);
    if (
      !finalTranscript ||
      finalTranscript.toUpperCase().includes("NO_SPEECH") ||
      finalTranscript.trim() === "0:00"
    ) {
      return noSpeechResponse();
    }

    const cefrLevel = await getCefrLevel(identity.uid);
    const contents = buildConversationContents(body.history, finalTranscript);

    const config = {
      systemInstruction: buildSystemPrompt(body, cefrLevel, scenarioInstruction),
      responseMimeType: "application/json",
      responseSchema: feedbackSchema,
      temperature: 0.7,
    };

    let response;
    try {
      response = await ai.models.generateContent({ model: PRIMARY_MODEL, contents, config });
    } catch (error) {
      console.warn("Primary tutor model failed; using fallback model.", safeErrorDetails(error));
      response = await ai.models.generateContent({ model: FALLBACK_MODEL, contents, config });
    }

    const data = JSON.parse(response.text ?? "{}") as Record<string, unknown>;
    data.userTranscript = data.userTranscript || finalTranscript;
    return NextResponse.json(data);
  } catch (error) {
    const handled = securityErrorResponse(error);
    if (handled) return handled;

    console.error("Chat endpoint failed.", safeErrorDetails(error));
    return NextResponse.json({ error: "Failed to generate an AI response." }, { status: 500 });
  }
}
