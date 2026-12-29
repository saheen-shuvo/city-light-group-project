import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import config from "../../config";
import { MAX_HISTORY_MESSAGE_LENGTH, type TChatHistoryItem } from "./chat.validation";

/**
 * The browser keeps the conversation, so an "assistant" turn coming back from it
 * could have been written by anyone. Every answer is signed when it is sent, and
 * only assistant turns with a valid signature are shown to the model again.
 * This stays stateless, so it works across serverless instances.
 */
/**
 * Signatures are handed to anonymous visitors, so a short secret could be
 * guessed offline. Anything shorter than this is not used.
 */
const MIN_SECRET_LENGTH = 32;

export const createHistorySigner = (secret?: string) => {
  // A dedicated key is derived so the secret itself never signs anything public.
  // Without a strong secret the key is per process: earlier answers are then dropped
  // after a restart, which only costs context.
  const key = secret && secret.length >= MIN_SECRET_LENGTH
    ? createHmac("sha256", secret).update("city-light:chat-history:v1").digest()
    : randomBytes(32);

  const digest = (content: string) => createHmac("sha256", key).update(content.trim()).digest();

  const sign = (content: string): string => digest(content).toString("base64url");

  const verify = (content: string, signature: string | undefined): boolean => {
    if (!signature) {
      return false;
    }

    const expected = digest(content);
    const received = Buffer.from(signature, "base64url");

    return received.length === expected.length && timingSafeEqual(received, expected);
  };

  /**
   * Keeps visitor turns and genuine answers, then trims them for the model. The
   * signature covers the full answer, so trimming happens after verification.
   */
  const filter = (history: TChatHistoryItem[]): TChatHistoryItem[] =>
    history
      .filter((item) => item.role === "user" || verify(item.content, item.signature))
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, MAX_HISTORY_MESSAGE_LENGTH),
      }));

  return { sign, verify, filter };
};

// Never the JWT secret: a guessed one would let anyone forge admin tokens. The
// provider key is long, random and server-only, so it is a safe default.
export const historySigner = createHistorySigner(
  config.chat_history_secret || config.openrouter_api_key,
);
