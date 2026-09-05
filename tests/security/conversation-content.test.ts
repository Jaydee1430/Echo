import assert from "node:assert/strict";
import test from "node:test";
import { buildConversationContents } from "../../src/lib/conversation-content.ts";

test("drops the UI model greeting and builds alternating Gemini history", () => {
  const contents = buildConversationContents(
    [
      { role: "model", text: "Welcome to Echo." },
      { role: "user", text: "I enjoy hiking." },
      { role: "model", text: "Where do you hike?" },
    ],
    "Usually near my city.",
  );

  assert.deepEqual(contents, [
    { role: "user", parts: [{ text: "I enjoy hiking." }] },
    { role: "model", parts: [{ text: "Where do you hike?" }] },
    { role: "user", parts: [{ text: "Usually near my city." }] },
  ]);
});

test("merges repeated roles so untrusted history cannot create invalid turns", () => {
  const contents = buildConversationContents(
    [
      { role: "user", text: "First fragment." },
      { role: "user", text: "Second fragment." },
    ],
    "Latest message.",
  );

  assert.deepEqual(contents, [
    {
      role: "user",
      parts: [{ text: "First fragment.\nSecond fragment.\nLatest message." }],
    },
  ]);
});
