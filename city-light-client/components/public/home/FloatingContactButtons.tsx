"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  MessageSquareText,
  Phone,
  Send,
  ArrowUp,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteConfig } from "@/lib/site.config";
import { localizedPath } from "@/lib/i18n";
import { useLocale } from "@/lib/providers/locale-provider";

// The chat panel is only downloaded when a visitor reaches for it. If the
// download fails, the page keeps working without the panel.
const loadChatWidget = () => import("@/components/public/chat/ChatWidget");
const ChatWidget = dynamic(
  () => loadChatWidget().catch(() => ({ default: () => null })),
  { ssr: false },
);

const WHATSAPP_MESSAGE = "Hi, I would like to know about...";

// The AI assistant calls our own /api/chat endpoint. Keep the explicit
// NEXT_PUBLIC_RAG_ENABLED=false opt-out for deployments that cannot use it.
const RAG_ENABLED = process.env.NEXT_PUBLIC_RAG_ENABLED !== "false";

function formatWhatsAppNumber(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits.startsWith("0") ? `880${digits.slice(1)}` : digits;
}

export default function FloatingContactButtons({
  projectSlug,
}: {
  /** Set on a property page, so the assistant knows which project is open. */
  projectSlug?: string;
}) {
  const { locale, messages } = useLocale();
  const [isChatOpen, setIsChatOpen] = useState(false);
  // Stays true after the first open so the conversation survives closing.
  const [hasOpenedChat, setHasOpenedChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const contactActions = [
    {
      label: messages.contactActions.call,
      icon: Phone,
      href: siteConfig.contact.phone
        ? `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`
        : localizedPath(locale, "/contact"),
    },
    {
      label: messages.contactActions.whatsapp,
      icon: MessageCircle,
      href: siteConfig.contact.whatsapp
        ? `https://wa.me/${formatWhatsAppNumber(siteConfig.contact.whatsapp)}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
        : localizedPath(locale, "/contact"),
      target: "_blank",
      rel: "noopener noreferrer",
    },
    {
      label: messages.contactActions.reachUs,
      icon: Mail,
      href: siteConfig.contact.email
        ? `mailto:${siteConfig.contact.email}`
        : localizedPath(locale, "/contact"),
    },
  ];

  const sendChatMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = chatMessage.trim();

    if (!message || !siteConfig.contact.whatsapp) {
      return;
    }

    const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(siteConfig.contact.whatsapp)}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    let frame = 0;

    const updateScrollProgress = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress =
          scrollableHeight > 0
            ? Math.min((window.scrollY / scrollableHeight) * 100, 100)
            : 0;

        setScrollProgress(progress);
        setShowBackToTop(window.scrollY > 160);
      });
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  return (
    <>
      <div
        aria-label={messages.contactActions.label}
        className="fixed bottom-5 left-4 z-40 flex flex-row gap-2 sm:bottom-auto sm:left-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2 sm:flex-col"
      >
        {contactActions.map(({ label, icon: Icon, href, target, rel }) => (
          <div key={label} className="group relative">
            <Link
              href={href}
              target={target}
              rel={rel}
              aria-label={label}
              title={label}
              className="flex size-9 items-center justify-center rounded-full border border-white/50 bg-primary text-primary-foreground shadow-[0_8px_25px_rgba(13,31,24,0.2)] transition-all duration-200 hover:scale-105 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:size-11"
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <span className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-brand-panel px-3 py-2 text-[11px] font-medium tracking-wide text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:right-5">
        {showBackToTop && (
          <button
            type="button"
            aria-label={messages.contactActions.backToTop}
            title={messages.contactActions.backToTop}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="relative flex size-11 items-center justify-center rounded-full border border-white/50 bg-primary text-primary-foreground shadow-[0_8px_25px_rgba(13,31,24,0.2)] transition-all duration-200 hover:scale-105 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg
              viewBox="0 0 44 44"
              className="absolute inset-0 size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r="19"
                fill="none"
                stroke="rgba(255,255,255,.25)"
                strokeWidth="2"
              />
              <circle
                cx="22"
                cy="22"
                r="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - scrollProgress}
              />
            </svg>
            <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          aria-label={messages.contactActions.chat}
          title={messages.contactActions.chat}
          aria-expanded={isChatOpen}
          onClick={() => {
            setHasOpenedChat(true);
            setIsChatOpen(true);
          }}
          onPointerEnter={RAG_ENABLED ? () => void loadChatWidget().catch(() => {}) : undefined}
          onFocus={RAG_ENABLED ? () => void loadChatWidget().catch(() => {}) : undefined}
          className="group relative flex size-11 items-center justify-center rounded-full border border-white/50 bg-primary text-primary-foreground shadow-[0_8px_25px_rgba(13,31,24,0.2)] transition-all duration-200 hover:scale-105 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <MessageSquareText size={19} strokeWidth={1.8} aria-hidden="true" />
          <span className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-brand-panel px-3 py-2 text-[11px] font-medium tracking-wide text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
            {messages.contactActions.chat}
          </span>
        </button>
      </div>

      {RAG_ENABLED ? (
        hasOpenedChat && (
          <ChatWidget
            open={isChatOpen}
            onOpenChange={setIsChatOpen}
            projectSlug={projectSlug}
          />
        )
      ) : (
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-auto bottom-20 left-auto right-4 w-[calc(100%-2rem)] max-w-sm translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-2xl p-0 sm:right-5 sm:bottom-24"
        >
          <DialogHeader className="relative bg-primary px-5 py-4 pr-12 text-primary-foreground">
            <DialogTitle className="text-base text-primary-foreground">
              {messages.contactActions.chatTitle}
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/80">
              {messages.contactActions.chatDescription}
            </DialogDescription>
            <DialogClose
              render={
                <button
                  type="button"
                  aria-label={messages.contactActions.closeChat}
                  className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-primary-foreground/80 transition-colors hover:bg-white/10 hover:text-primary-foreground"
                />
              }
            >
              <X size={18} aria-hidden="true" />
            </DialogClose>
          </DialogHeader>

          <div className="flex max-h-[55vh] flex-col gap-4 p-5">
            <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6">
              {messages.contactActions.chatGreeting}
            </div>

            <div className="flex flex-wrap gap-2">
              {messages.contactActions.quickOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setChatMessage(option)}
                  className="rounded-full border border-border px-3 py-2 text-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {option}
                </button>
              ))}
            </div>

            <form onSubmit={sendChatMessage} className="flex gap-2">
              <label htmlFor="floating-chat-message" className="sr-only">
                {messages.contactActions.chatPlaceholder}
              </label>
              <input
                id="floating-chat-message"
                value={chatMessage}
                onChange={(event) => setChatMessage(event.target.value)}
                placeholder={messages.contactActions.chatPlaceholder}
                className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={!chatMessage.trim()}
                aria-label={messages.contactActions.send}
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
      )}
    </>
  );
}
