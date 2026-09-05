import { z } from "zod";

export const MAX_CHAT_BODY_BYTES = 3_750_000;
export const MAX_TTS_BODY_BYTES = 8_192;
export const MAX_AUDIO_BYTES = 2_500_000;

const allowedAudioMimeTypes = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
]);

const audioMimeTypeSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .transform((value) => value.toLowerCase())
  .refine((value) => {
    const [baseType, ...parameters] = value.split(";");
    return (
      allowedAudioMimeTypes.has(baseType) &&
      parameters.every((parameter) => /^codecs=[a-z0-9._-]+$/.test(parameter.trim()))
    );
  }, "Unsupported audio MIME type.")
  // Gemini requires the fixed IANA type; codec parameters describe the browser recording only.
  .transform((value) => value.split(";", 1)[0]);

const audioBase64Schema = z
  .string()
  .min(4)
  .max(Math.ceil((MAX_AUDIO_BYTES * 4) / 3) + 4)
  .refine(
    (value) => value.length % 4 === 0 && /^[A-Za-z0-9+/]*={0,2}$/.test(value),
    "Audio must be valid base64.",
  )
  .refine((value) => {
    const paddingBytes = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
    return (value.length * 3) / 4 - paddingBytes <= MAX_AUDIO_BYTES;
  }, "Audio exceeds the maximum decoded size.");

const historyMessageSchema = z
  .object({
    role: z.enum(["user", "model"]),
    text: z.string().trim().min(1).max(2_000),
  })
  .strict();

export const cefrLevelSchema = z.enum([
  "Beginner (A1/A2)",
  "Intermediate (B1/B2)",
  "Advanced (C1/C2)",
]);

export const chatRequestSchema = z
  .object({
    transcript: z.string().trim().min(1).max(4_000).optional(),
    audioBase64: audioBase64Schema.optional(),
    mimeType: audioMimeTypeSchema.default("audio/webm"),
    mode: z.enum(["Casual Conversation", "Job Interview", "Role Play"]),
    jobRole: z.string().trim().min(1).max(100).optional(),
    scenarioId: z.string().trim().min(1).max(40).optional(),
    history: z.array(historyMessageSchema).max(20).default([]),
  })
  .strict()
  .superRefine((data, context) => {
    if (!data.transcript && !data.audioBase64) {
      context.addIssue({
        code: "custom",
        message: "A transcript or audio recording is required.",
        path: ["transcript"],
      });
    }

    if (data.mode === "Job Interview" && !data.jobRole) {
      context.addIssue({ code: "custom", message: "A job role is required.", path: ["jobRole"] });
    }

    if (data.mode === "Role Play" && !data.scenarioId) {
      context.addIssue({ code: "custom", message: "A scenario is required.", path: ["scenarioId"] });
    }

    if (data.mode !== "Job Interview" && data.jobRole) {
      context.addIssue({ code: "custom", message: "Job role is not allowed for this mode.", path: ["jobRole"] });
    }

    if (data.mode !== "Role Play" && data.scenarioId) {
      context.addIssue({ code: "custom", message: "Scenario is not allowed for this mode.", path: ["scenarioId"] });
    }
  });

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const ttsRequestSchema = z
  .object({
    text: z.string().trim().min(1).max(1_000),
  })
  .strict();

export type TtsRequest = z.infer<typeof ttsRequestSchema>;
