import { NextResponse } from "next/server";
import * as googleTTS from "google-tts-api";
import rateLimit from "@/lib/rate-limit";

const ttsLimiter = rateLimit({
  interval: 5 * 60 * 1000, // 5 minutes
  uniqueTokenPerInterval: 500,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text } = body;

    const token = req.headers.get("x-forwarded-for") || "anonymous";

    // 1. Rate limiting check (max 30 requests per 5 mins per token)
    try {
      await ttsLimiter.check(30, token);
    } catch {
      return NextResponse.json({ error: "Too many TTS requests. Please wait a few minutes." }, { status: 429 });
    }

    // 2. Strict Input Validation
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json({ error: "Text parameter is required." }, { status: 400 });
    }

    const cleanText = text.trim().slice(0, 1000);

    // 3. Generate natural female audio using google-tts-api
    const results = await googleTTS.getAllAudioBase64(cleanText, {
      lang: "en",
      slow: false,
      host: "https://translate.google.com",
      timeout: 10000,
      splitPunct: ".?!;:",
    });

    const buffers = results.map((r: { base64: string }) => Buffer.from(r.base64, "base64"));
    const combinedBuffer = Buffer.concat(buffers);

    return new NextResponse(combinedBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error: any) {
    console.error("TTS Endpoint Error:", error);
    return NextResponse.json({ error: error.message || "Failed to synthesize TTS audio." }, { status: 500 });
  }
}
