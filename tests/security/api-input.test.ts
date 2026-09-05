import assert from "node:assert/strict";
import test from "node:test";
import { isAppCheckEnforced } from "../../src/lib/app-check-policy.ts";
import { chatRequestSchema, ttsRequestSchema } from "../../src/lib/api-input.ts";

test("keeps App Check optional unless explicitly enforced", () => {
  assert.equal(isAppCheckEnforced(undefined), false);
  assert.equal(isAppCheckEnforced("false"), false);
  assert.equal(isAppCheckEnforced("true"), true);
});

test("accepts a bounded casual audio request", () => {
  const result = chatRequestSchema.safeParse({
    audioBase64: "YWJjZA==",
    mimeType: "audio/webm;codecs=opus",
    mode: "Casual Conversation",
    history: [{ role: "model", text: "Tell me about your day." }],
  });

  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.mimeType, "audio/webm");
});

test("rejects requests without transcript or audio", () => {
  const result = chatRequestSchema.safeParse({ mode: "Casual Conversation" });
  assert.equal(result.success, false);
});

test("rejects oversized transcript and conversation history", () => {
  const oversizedTranscript = chatRequestSchema.safeParse({
    transcript: "a".repeat(4_001),
    mode: "Casual Conversation",
  });
  const oversizedHistory = chatRequestSchema.safeParse({
    transcript: "hello",
    mode: "Casual Conversation",
    history: Array.from({ length: 21 }, () => ({ role: "user", text: "hello" })),
  });

  assert.equal(oversizedTranscript.success, false);
  assert.equal(oversizedHistory.success, false);
});

test("requires trusted scenario IDs and mode-specific fields", () => {
  const missingScenario = chatRequestSchema.safeParse({
    transcript: "hello",
    mode: "Role Play",
  });
  const unexpectedJobRole = chatRequestSchema.safeParse({
    transcript: "hello",
    mode: "Casual Conversation",
    jobRole: "Engineer",
  });

  assert.equal(missingScenario.success, false);
  assert.equal(unexpectedJobRole.success, false);
});

test("rejects unsupported MIME types and unknown fields", () => {
  const invalidMime = chatRequestSchema.safeParse({
    audioBase64: "YWJjZA==",
    mimeType: "text/html",
    mode: "Casual Conversation",
  });
  const unknownField = ttsRequestSchema.safeParse({ text: "Hello", userId: "spoofed" });

  assert.equal(invalidMime.success, false);
  assert.equal(unknownField.success, false);
});

test("enforces the TTS text limit", () => {
  assert.equal(ttsRequestSchema.safeParse({ text: "Hello" }).success, true);
  assert.equal(ttsRequestSchema.safeParse({ text: "a".repeat(1_001) }).success, false);
});
