import { apiClient, apiGet, apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  ChatHistoryMessage,
  ChatRegistration,
} from "@/lib/types/chat.types";

/**
 * The session itself is an httpOnly cookie set by the API. All that is kept
 * here is the visitor's name, for the greeting, and when the session ends. The
 * name never leaves this browser again after registration.
 */
const STORAGE_KEY = "city-light-chat-visitor";

/**
 * Version of the consent wording in messages/*.json. Must match the API's
 * CHAT_CONSENT_VERSION.
 */
const CONSENT_VERSION = "2026-12-v2";

export type StoredVisitor = { name: string; expiresAt: string };

export function readVisitor(): StoredVisitor | null {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "null",
    ) as StoredVisitor | null;

    if (stored?.name && Date.parse(stored.expiresAt) > Date.now()) {
      return stored;
    }

    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked or hold bad data; the cookie still works.
  }

  return null;
}

export function forgetVisitor() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
}

export async function registerVisitor(details: ChatRegistration) {
  const response = await apiPost<{ data: { expiresAt: string } }>(
    endpoints.chat.session,
    { ...details, consentVersion: CONSENT_VERSION },
  );

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ name: details.name, expiresAt: response.data.expiresAt }),
    );
  } catch {
    // The greeting is just not personalised next time.
  }
}

export async function hasChatSession() {
  const response = await apiGet<{ data: { active: boolean } }>(
    endpoints.chat.session,
  );

  return response.data.active;
}

/** This session's earlier turns, so a returning visitor can carry on. */
export async function loadChatHistory() {
  const response = await apiGet<{
    data: { messages: ChatHistoryMessage[]; consentRequired: boolean };
  }>(endpoints.chat.history);

  return response.data;
}

export async function allowChatHistory() {
  await apiPost(endpoints.chat.consent, {
    consent: true,
    consentVersion: CONSENT_VERSION,
  });
}

export async function endChatSession() {
  await apiClient.delete(endpoints.chat.session);
  forgetVisitor();
}
