"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api-client";
import { askChat } from "@/lib/chat-service";
import {
  allowChatHistory,
  endChatSession,
  forgetVisitor,
  hasChatSession,
  loadChatHistory,
  readVisitor,
} from "@/lib/chat-session";
import ChatLeadForm, { type LeadRequest } from "./ChatLeadForm";
import ChatListings from "./ChatListings";
import ChatRegistrationForm from "./ChatRegistrationForm";
import type { ChatHistoryMessage } from "@/lib/types/chat.types";
import { useLocale } from "@/lib/providers/locale-provider";

/** Mirrors the backend limits (chat.validation.ts). */
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 6;

type UiMessage = ChatHistoryMessage & { id: string };

type ChatWidgetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectSlug?: string;
};

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function ChatWidget({
  open,
  onOpenChange,
  projectSlug,
}: ChatWidgetProps) {
  const { locale, messages: siteMessages } = useLocale();
  const copy = siteMessages.chatWidget;

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<string | null>(null);

  // This component only renders in the browser, after the first open, so storage
  // can be read straight away. A known visitor needs no request at all.
  const [visitorName, setVisitorName] = useState(
    () => readVisitor()?.name ?? "",
  );
  const [access, setAccess] = useState<"checking" | "form" | "ready">(() =>
    visitorName ? "ready" : "checking",
  );

  // Set for visitors who registered before chats were saved.
  const [consentRequired, setConsentRequired] = useState(false);

  // The follow-up request form, when a visitor has asked for one.
  const [lead, setLead] = useState<LeadRequest | null>(null);

  // No stored name does not mean no session: ask before showing the form.
  useEffect(() => {
    if (access !== "checking") {
      return;
    }

    let cancelled = false;
    hasChatSession()
      .catch(() => false)
      .then((active) => {
        if (!cancelled) {
          setAccess(active ? "ready" : "form");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [access]);

  // Restore the saved conversation once per session.
  useEffect(() => {
    if (access !== "ready") {
      return;
    }

    let cancelled = false;
    loadChatHistory()
      .then(({ messages: history, consentRequired: required }) => {
        if (!cancelled) {
          setConsentRequired(required);
          // Anything typed while this was loading wins.
          setMessages((previous) =>
            previous.length > 0
              ? previous
              : history.map((message) => ({ ...message, id: newId() })),
          );
        }
      })
      .catch((error) => {
        if (!cancelled && error instanceof ApiError && error.status === 401) {
          forgetVisitor();
          setVisitorName("");
          setAccess("form");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [access]);

  const listRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view. An answer with cards is read from its
  // first line, so that is scrolled to rather than the last card.
  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    const last = lastMessageRef.current;
    list.scrollTop =
      last && !isSending && !errorText && messages.at(-1)?.cards?.length
        ? list.scrollTop +
          last.getBoundingClientRect().top -
          list.getBoundingClientRect().top -
          8
        : list.scrollHeight;
  }, [messages, isSending, errorText, consentRequired]);

  // Focus the field when the panel opens.
  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open, access]);

  const describeError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError) {
        if (error.status === 429) {
          return copy.errorRateLimited;
        }
        if (error.status === 504 || error.isTimeout) {
          return copy.errorSlow;
        }
      }

      return copy.errorGeneric;
    },
    [copy],
  );

  const endSession = async () => {
    setErrorText(null);
    setLastFailed(null);

    try {
      await endChatSession();
    } catch (error) {
      // The cookie may still be valid, so do not pretend it is gone.
      setErrorText(describeError(error));
      return;
    }

    setMessages([]);
    setLead(null);
    setInput("");
    setVisitorName("");
    setAccess("form");
  };

  const allowHistory = async () => {
    setErrorText(null);
    setLastFailed(null);

    try {
      await allowChatHistory();
      setConsentRequired(false);
    } catch (error) {
      setErrorText(describeError(error));
    }
  };

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();

      if (!text || isSending) {
        return;
      }

      const history: ChatHistoryMessage[] = messages
        .slice(-MAX_HISTORY_MESSAGES)
        .map((message) => ({
          role: message.role,
          // A signed answer must go back unchanged; the API trims it after
          // checking the signature.
          content: message.signature
            ? message.content
            : message.content.slice(0, MAX_MESSAGE_LENGTH),
          signature: message.signature,
        }));

      setMessages((previous) => [
        ...previous,
        { id: newId(), role: "user", content: text },
      ]);
      setInput("");
      setLead(null);
      setErrorText(null);
      setLastFailed(null);
      setIsSending(true);

      try {
        const answer = await askChat({
          message: text,
          locale,
          history,
          projectSlug,
        });

        setMessages((previous) => [
          ...previous,
          {
            id: newId(),
            role: "assistant",
            content: answer.answer,
            signature: answer.signature,
            cards: answer.cards,
            actions: answer.actions,
          },
        ]);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          // The session expired. Keep the question for after registering.
          forgetVisitor();
          setVisitorName("");
          // Never carry one session's conversation into the next.
          setMessages([]);
          setLead(null);
          setInput(text);
          setAccess("form");
          return;
        }

        setErrorText(describeError(error));
        setLastFailed(text);
      } finally {
        setIsSending(false);
      }
    },
    [describeError, isSending, locale, messages, projectSlug],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-auto bottom-20 left-auto right-4 flex h-[min(560px,calc(100dvh-7rem))] w-[calc(100%-2rem)] max-w-sm translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:right-5 sm:bottom-24"
      >
        <DialogHeader className="relative shrink-0 bg-primary px-5 py-4 pr-12 text-primary-foreground">
          <DialogTitle className="text-base text-primary-foreground">
            {copy.title}
          </DialogTitle>
          <DialogDescription className="text-xs text-primary-foreground/80">
            {copy.subtitle}
          </DialogDescription>
          <DialogClose
            render={
              <button
                type="button"
                aria-label={copy.close}
                className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-primary-foreground/80 transition-colors hover:bg-white/10 hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              />
            }
          >
            <X size={18} aria-hidden="true" />
          </DialogClose>
        </DialogHeader>

        <div
          ref={listRef}
          role="log"
          aria-live="polite"
          aria-atomic="false"
          className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4"
        >
          {access === "ready" && (
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6">
              {visitorName
                ? copy.greetingNamed.replace("{name}", () => visitorName)
                : copy.greeting}
            </div>
          )}

          {access === "checking" && (
            <p role="status" className="text-sm text-muted-foreground">
              {copy.checking}
            </p>
          )}

          {access === "form" && (
            <ChatRegistrationForm
              onRegistered={(name) => {
                setVisitorName(name);
                setAccess("ready");
              }}
            />
          )}

          {access === "ready" && (
            <button
              type="button"
              onClick={() => void endSession()}
              disabled={isSending}
              className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {copy.endSession}
            </button>
          )}

          {access === "ready" && messages.map((message, index) => (
            <Fragment key={message.id}>
              <div
                ref={index === messages.length - 1 ? lastMessageRef : undefined}
                className={
                  message.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                    : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6"
                }
              >
                {message.content}
              </div>
              <ChatListings
                locale={locale}
                cards={message.cards}
                actions={message.actions}
                onNavigate={() => onOpenChange(false)}
                onRequest={setLead}
              />
            </Fragment>
          ))}

          {access === "ready" && lead && (
            <ChatLeadForm
              key={`${lead.kind}:${lead.slug ?? ""}`}
              request={lead}
              onClose={() => setLead(null)}
              onNavigate={() => onOpenChange(false)}
              onExpired={() => {
                forgetVisitor();
                setVisitorName("");
                setMessages([]);
                setLead(null);
                setAccess("form");
              }}
            />
          )}

          {isSending && (
            <div
              className="flex max-w-[85%] items-center gap-2 rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-muted-foreground"
              aria-label={copy.thinking}
            >
              <span className="flex gap-1" aria-hidden="true">
                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.2s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.1s]" />
                <span className="size-1.5 animate-bounce rounded-full bg-current" />
              </span>
              <span>{copy.thinking}</span>
            </div>
          )}

          {errorText && (
            <div
              role="alert"
              className="max-w-[85%] rounded-2xl rounded-tl-sm border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
            >
              <p>{errorText}</p>
              {lastFailed && (
                <button
                  type="button"
                  onClick={() => void send(lastFailed)}
                  disabled={isSending}
                  className="mt-2 rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive"
                >
                  {copy.retry}
                </button>
              )}
            </div>
          )}

          {access === "ready" && messages.length === 0 && !isSending && (
            <div className="flex flex-wrap gap-2 pt-1">
              {copy.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="rounded-full border border-border px-3 py-2 text-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Last, so that appearing late moves nothing above it. */}
          {access === "ready" && consentRequired && (
            <div className="rounded-2xl border border-border px-4 py-3 text-xs leading-5 text-muted-foreground">
              <p>{copy.savePrompt}</p>
              <button
                type="button"
                onClick={() => void allowHistory()}
                className="mt-2 rounded-full border border-border px-3 py-2 text-foreground transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {copy.saveAllow}
              </button>
            </div>
          )}
        </div>

        <form
          hidden={access !== "ready"}
          onSubmit={handleSubmit}
          className="shrink-0 border-t border-border px-4 pb-3 pt-3"
        >
          <label htmlFor="assistant-chat-input" className="sr-only">
            {copy.placeholder}
          </label>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="assistant-chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={copy.placeholder}
              maxLength={MAX_MESSAGE_LENGTH}
              autoComplete="off"
              enterKeyHint="send"
              // Not disabled while waiting: that would throw keyboard focus away.
              readOnly={isSending}
              className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-base outline-none transition-colors focus:border-primary read-only:opacity-60 sm:text-sm"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label={copy.send}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Send size={17} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
            {copy.disclaimer}
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
