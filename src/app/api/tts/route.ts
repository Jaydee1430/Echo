import { NextResponse } from "next/server";
import * as googleTTS from "google-tts-api";
import { MAX_TTS_BODY_BYTES, ttsRequestSchema } from "@/lib/api-input";
import {
  ApiSecurityError,
  assertJsonRequest,
  authenticateApiRequest,
  parseJsonRequest,
} from "@/lib/api-security";
import {
  enforceRateLimits,
  RateLimitExceededError,
  RateLimitServiceError,
  type RateLimitRule,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const TTS_RATE_LIMITS: readonly RateLimitRule[] = [
  { namespace: "tts-user-burst", scope: "user", limit: 60, windowMs: 5 * 60 * 1_000 },
  { namespace: "tts-ip-burst", scope: "ip", limit: 240, windowMs: 5 * 60 * 1_000 },
];

function cleanSpeechText(text: string): string {
  return text
    .replace(/[*_#`~[\]()]/g, "")
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function securityErrorResponse(error: unknown): NextResponse | null {
  if (error instanceof ApiSecurityError) {
    return NextResponse.json({ error: error.publicMessage }, { status: error.status });
  }

  if (error instanceof RateLimitExceededError) {
    return NextResponse.json(
      { error: "TTS request limit reached. Please try again later." },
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
    assertJsonRequest(request, MAX_TTS_BODY_BYTES);
    await enforceRateLimits(TTS_RATE_LIMITS, identity);

    const body = await parseJsonRequest(request, MAX_TTS_BODY_BYTES, ttsRequestSchema);
    const cleanText = cleanSpeechText(body.text);
    if (!cleanText) {
      throw new ApiSecurityError(400, "Text is empty after sanitization.");
    }

    const results = await googleTTS.getAllAudioBase64(cleanText, {
      lang: "en",
      slow: false,
      host: "https://translate.google.com",
      timeout: 10_000,
      splitPunct: ".?!;:",
    });

    const buffers = results.map((result: { base64: string }) => Buffer.from(result.base64, "base64"));
    const combinedBuffer = Buffer.concat(buffers);

    return new NextResponse(combinedBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    const handled = securityErrorResponse(error);
    if (handled) return handled;

    console.error("TTS endpoint failed.");
    return NextResponse.json({ error: "Failed to synthesize speech." }, { status: 500 });
  }
}
