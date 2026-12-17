import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Globe2,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

const quickLinks = [
  {
    title: "Add property",
    description: "Create a new property listing and publish it to the public site.",
    href: "/dashboard/admin/add-properties",
    icon: PlusCircle,
  },
  {
    title: "Manage properties",
    description: "Review, update, or remove property listings from the dashboard.",
    href: "/dashboard/admin/properties",
    icon: Building2,
  },
  {
    title: "Open public website",
    description: "Visit the City Light Group public website.",
    href: "/",
    icon: Globe2,
  },
];

export function DashboardOverview() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Admin workspace
        </p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
          Dashboard overview
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Welcome to your City Light Group workspace. Use the navigation to
          browse the customer-facing property pages or return to the public
          website.
        </p>
      </section>

      <section
        aria-label="Dashboard quick links"
        className="grid gap-4 md:grid-cols-2"
      >
        {quickLinks.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-gold hover:bg-card"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>
              <h2 className="mt-5 font-serif text-xl text-foreground">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </Link>
          );
        })}
      </section>

      <section className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
          <ShieldCheck size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Secure admin session
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            This dashboard verifies your administrator session with the
            City Light Group API before showing its contents.
          </p>
        </div>
      </section>
    </div>
  );
}
