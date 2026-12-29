import { apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  ChatAnswer,
  ChatRequest,
  ChatResponse,
  LeadReceipt,
  LeadRequestPayload,
} from "@/lib/types/chat.types";

/**
 * Asks the backend assistant. The browser only ever talks to our own API —
 * the OpenRouter key lives in the server environment and is never exposed to
 * the client bundle.
 */
export async function askChat(request: ChatRequest): Promise<ChatAnswer> {
  const response = await apiPost<ChatResponse>(endpoints.chat.ask, request, {
    // The backend spends at most 25s on the model, retry included, before it
    // answers from the database. The rest covers the database and network.
    timeout: 35_000,
  });

  return response.data;
}

/** Name and phone are taken from the registration, not sent from here. */
export async function submitLead(request: LeadRequestPayload) {
  const response = await apiPost<{ data: LeadReceipt }>(
    endpoints.chat.leads,
    request,
  );

  return response.data;
}
