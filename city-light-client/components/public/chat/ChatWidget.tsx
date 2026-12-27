"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import type { ChatHistoryMessage, ChatRole } from "@/lib/types/chat.types";
import { useLocale } from "@/lib/providers/locale-provider";

/** Mirrors the backend limits (chat.validation.ts). */
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 6;

type UiMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

type ChatWidgetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function ChatWidget({ open, onOpenChange }: ChatWidgetProps) {
  const { locale, messages: siteMessages } = useLocale();
  const copy = siteMessages.chatWidget;

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, isSending, errorText]);

  // Focus the field when the panel opens.
  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [open]);

  const describeError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError) {
        if (error.status === 429) {
          return copy.errorRateLimited;
        }
        if (error.status === 504) {
          return copy.errorSlow;
        }
      }

      return copy.errorGeneric;
    },
    [copy],
  );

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
          // The API forwards at most 500 characters per earlier turn.
          content: message.content.slice(0, MAX_MESSAGE_LENGTH),
        }));

      setMessages((previous) => [
        ...previous,
        { id: newId(), role: "user", content: text },
      ]);
      setInput("");
      setErrorText(null);
      setLastFailed(null);
      setIsSending(true);

      try {
        const answer = await askChat({ message: text, locale, history });

        setMessages((previous) => [
          ...previous,
          { id: newId(), role: "assistant", content: answer.answer },
        ]);
      } catch (error) {
        setErrorText(describeError(error));
        setLastFailed(text);
      } finally {
        setIsSending(false);
      }
    },
    [describeError, isSending, locale, messages],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-auto bottom-20 left-auto right-4 flex max-h-[min(560px,calc(100dvh-7rem))] w-[calc(100%-2rem)] max-w-sm translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:right-5 sm:bottom-24"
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
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6">
            {copy.greeting}
          </div>

          {messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground"
                  : "max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6"
              }
            >
              {message.content}
            </div>
          ))}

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

          {messages.length === 0 && !isSending && (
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
        </div>

        <form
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
              disabled={isSending}
              className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary disabled:opacity-60"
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
