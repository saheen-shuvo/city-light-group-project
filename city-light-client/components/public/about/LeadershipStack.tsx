import SectionHeading from "@/components/public/shared/SectionHeading";
import LeadershipCarousel from "@/components/public/about/LeadershipCarousel";
import { leadershipProfiles } from "@/lib/people";
import type { Messages } from "@/lib/i18n";

export default function LeadershipStack({
  messages,
}: {
  messages: Messages["aboutPage"]["leadership"];
}) {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-title"
      className="scroll-mt-24 overflow-x-clip bg-card px-5 py-14 sm:px-8 sm:py-16 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <LeadershipCarousel
          profiles={leadershipProfiles}
          messages={messages}
          heading={
            <SectionHeading
              id="leadership-title"
              eyebrow={messages.eyebrow}
              title={messages.title}
              description={messages.description}
              compact
            />
          }
        />
      </div>
    </section>
  );
}
