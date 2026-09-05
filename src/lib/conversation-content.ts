import type { Content } from "@google/genai";
import type { ChatRequest } from "@/lib/api-input";

type ConversationRole = "user" | "model";

/**
 * Gemini conversation history must begin with a user turn and alternate roles.
 * Echo's local UI starts with a model greeting, so that greeting is intentionally
 * omitted and repeated roles are merged before the latest user turn is appended.
 */
export function buildConversationContents(
  history: ChatRequest["history"],
  finalTranscript: string,
): Content[] {
  const contents: Array<{
    role: ConversationRole;
    parts: [{ text: string }];
  }> = [];

  const appendTurn = (role: ConversationRole, text: string) => {
    if (contents.length === 0 && role === "model") return;

    const previous = contents.at(-1);
    if (previous?.role === role) {
      previous.parts[0].text = `${previous.parts[0].text}\n${text}`;
      return;
    }

    contents.push({ role, parts: [{ text }] });
  };

  history.forEach((message) => appendTurn(message.role, message.text));
  appendTurn("user", finalTranscript);

  return contents;
}
