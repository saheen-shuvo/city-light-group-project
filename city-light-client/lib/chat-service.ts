import { apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type { ChatAnswer, ChatRequest, ChatResponse } from "@/lib/types/chat.types";

/**
 * Asks the backend assistant. The browser only ever talks to our own API —
 * the OpenRouter key lives in the server environment and is never exposed to
 * the client bundle.
 */
export async function askChat(request: ChatRequest): Promise<ChatAnswer> {
  const response = await apiPost<ChatResponse>(endpoints.chat.ask, request, {
    // The backend allows up to 30s for the model before it gives up.
    timeout: 45_000,
  });

  return response.data;
}
