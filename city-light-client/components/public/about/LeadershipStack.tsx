import SectionHeading from "@/components/public/shared/SectionHeading";
import LeadershipCarousel from "@/components/public/about/LeadershipCarousel";
import { leadershipProfiles } from "@/lib/people";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";

type LeadershipMessages = Messages["aboutPage"]["leadership"];

export default function LeadershipStack({
  messages,
}: {
  messages: LeadershipMessages;
}) {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-title"
      className="scroll-mt-24 overflow-x-clip bg-background px-5 pb-20 pt-20 sm:px-8 sm:pt-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            description={messages.description}
          />
          <p
            aria-hidden="true"
            className="flex shrink-0 items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
          >
            {messages.stackHint}
            <span className="h-px w-10 bg-border" />
          </p>
        </div>

        <div className="reveal mt-10 sm:mt-12">
          <LeadershipCarousel
            profiles={leadershipProfiles}
            messages={messages}
          />
        </div>
      </div>
    </section>
  );
}
