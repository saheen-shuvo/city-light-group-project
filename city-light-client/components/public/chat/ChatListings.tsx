import Link from "next/link";
import type { LeadRequest } from "./ChatLeadForm";
import type { ChatAction, ChatPropertyCard } from "@/lib/types/chat.types";

type ChatListingsProps = {
  locale: string;
  cards?: ChatPropertyCard[];
  actions?: ChatAction[];
  /** Closes the chat so the page it links to is visible. */
  onNavigate: () => void;
  /** Opens the follow-up request form. */
  onRequest: (request: LeadRequest) => void;
};

const actionClassName =
  "rounded-full border border-border px-3 py-2 text-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Recommendation cards and follow-up options under an answer. All text is the API's. */
export default function ChatListings({
  locale,
  cards = [],
  actions = [],
  onNavigate,
  onRequest,
}: ChatListingsProps) {
  const property = (slug: string) =>
    `/${locale}/properties/${encodeURIComponent(slug)}`;

  return (
    <>
      {cards.length > 0 && (
        <ul className="max-w-[92%] space-y-2">
          {cards.map((card) => (
            <li key={card.slug}>
              <Link
                href={property(card.slug)}
                prefetch={false}
                onClick={onNavigate}
                className="block rounded-xl border border-border px-3 py-2.5 text-xs leading-5 transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="block text-sm font-semibold text-primary-text underline underline-offset-2">
                  {card.title}
                </span>
                <span className="block text-muted-foreground">
                  {card.summary}
                </span>
                <span className="block font-medium">{card.price}</span>
                {card.match && (
                  <span
                    className={`mt-1 inline-block rounded border px-1.5 ${
                      card.match.exact
                        ? "border-success font-semibold"
                        : "border-dashed border-amber-600 text-muted-foreground"
                    }`}
                  >
                    {card.match.label}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map(({ kind, label, slug }) =>
            kind === "browse" ? (
              <Link
                key={kind}
                href={`/${locale}/properties`}
                prefetch={false}
                onClick={onNavigate}
                className={actionClassName}
              >
                {label}
              </Link>
            ) : (
              <button
                key={kind}
                type="button"
                onClick={() => onRequest({ kind, label, slug })}
                className={actionClassName}
              >
                {label}
              </button>
            ),
          )}
        </div>
      )}
    </>
  );
}
