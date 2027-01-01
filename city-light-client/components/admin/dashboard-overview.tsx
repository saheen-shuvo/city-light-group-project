"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Eye,
  Globe2,
  Images,
  ListChecks,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useAllAdminProperties } from "@/hooks/use-admin-properties";
import { useVisitStats } from "@/hooks/use-visit-stats";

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
    title: "Add construction status",
    description:
      "Publish stage-by-stage construction progress for a property.",
    href: "/dashboard/admin/add-construction-status",
    icon: PlusCircle,
  },
  {
    title: "View construction status",
    description:
      "Review, update, or remove construction progress entries from the dashboard.",
    href: "/dashboard/admin/construction-status",
    icon: ListChecks,
  },
  {
    title: "Manage reviews",
    description: "Upload and manage customer review images from the dashboard.",
    href: "/dashboard/admin/reviews",
    icon: Images,
  },
  {
    title: "Open public website",
    description: "Visit the City Light Properties Ltd. public website.",
    href: "/",
    icon: Globe2,
  },
];

const statusColors: Record<string, string> = {
  Ongoing: "#d5bb8c",
  Completed: "#3f6b58",
  Upcoming: "#8d9aa5",
};

const typeColors: Record<string, string> = {
  Residential: "#d5bb8c",
  Commercial: "#3f6b58",
  Land: "#8d9aa5",
};

const numberFormatter = new Intl.NumberFormat("en-US");

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  color: "var(--foreground)",
  fontSize: "12px",
  boxShadow: "0 12px 30px rgba(13, 31, 24, 0.15)",
};

interface StatCardProps {
  label: string;
  value: number | undefined;
  helper: string;
  icon: LucideIcon;
  delayMs: number;
}

function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  delayMs,
}: StatCardProps) {
  return (
    <article
      className="dashboard-rise rounded-xl border border-border bg-card p-5"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {label}
          </p>
          {value === undefined ? (
            <span className="mt-2 block h-8 w-16 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 font-serif text-3xl leading-none text-foreground">
              {numberFormatter.format(value)}
            </p>
          )}
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary-text">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{helper}</p>
    </article>
  );
}

export function DashboardOverview() {
  const propertiesQuery = useAllAdminProperties();
  const visitsQuery = useVisitStats();
  const properties = propertiesQuery.data ?? [];
  const visits = visitsQuery.data;

  const statusCounts = properties.reduce(
    (counts, property) => {
      counts[property.status] += 1;
      return counts;
    },
    { ONGOING: 0, COMPLETED: 0, UPCOMING: 0 },
  );
  const typeCounts = properties.reduce(
    (counts, property) => {
      counts[property.type] += 1;
      return counts;
    },
    { RESIDENTIAL: 0, COMMERCIAL: 0, LAND: 0 },
  );
  const publishedCount = properties.filter(
    (property) => property.isPublished,
  ).length;
  const draftCount = properties.length - publishedCount;
  const isLoading = propertiesQuery.isPending || visitsQuery.isPending;
  const hasError = propertiesQuery.isError || visitsQuery.isError;

  const statusData = [
    { name: "Ongoing", value: statusCounts.ONGOING },
    { name: "Completed", value: statusCounts.COMPLETED },
    { name: "Upcoming", value: statusCounts.UPCOMING },
  ];
  const typeData = [
    { name: "Residential", value: typeCounts.RESIDENTIAL },
    { name: "Commercial", value: typeCounts.COMMERCIAL },
    { name: "Land", value: typeCounts.LAND },
  ];
  const visitData = visits?.last7Days ?? [];
  const hasVisits = visitData.some((day) => day.visits > 0);

  function retryAll() {
    void propertiesQuery.refetch();
    void visitsQuery.refetch();
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Admin workspace
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Dashboard overview
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Track visitor traffic and monitor your property portfolio at a
            glance.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={retryAll}
          disabled={isLoading}
          className="h-9 w-fit border-border text-primary-text"
        >
          <RefreshCw
            aria-hidden="true"
            className={isLoading ? "animate-spin" : undefined}
          />
          {isLoading ? "Refreshing…" : "Refresh"}
        </Button>
      </section>

      {hasError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {propertiesQuery.isError
            ? "Could not load property statistics."
            : "Could not load visitor statistics."}{" "}
          <button
            type="button"
            onClick={retryAll}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </p>
      )}

      <section
        aria-label="Dashboard statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        <StatCard
          label="Total visits"
          value={isLoading ? undefined : (visits?.total ?? 0)}
          helper={`${numberFormatter.format(visits?.today ?? 0)} today`}
          icon={Eye}
          delayMs={0}
        />
        <StatCard
          label="Properties"
          value={isLoading ? undefined : properties.length}
          helper={`${publishedCount} published · ${draftCount} draft`}
          icon={Building2}
          delayMs={70}
        />
        <StatCard
          label="Ongoing"
          value={isLoading ? undefined : statusCounts.ONGOING}
          helper="Projects in progress"
          icon={Clock3}
          delayMs={140}
        />
        <StatCard
          label="Completed"
          value={isLoading ? undefined : statusCounts.COMPLETED}
          helper="Handed over projects"
          icon={CheckCircle2}
          delayMs={210}
        />
        <StatCard
          label="Upcoming"
          value={isLoading ? undefined : statusCounts.UPCOMING}
          helper="Upcoming projects"
          icon={CalendarClock}
          delayMs={280}
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article
          className="dashboard-rise rounded-xl border border-border bg-card p-5 sm:p-6"
          style={{ animationDelay: "120ms" }}
        >
          <header>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              Portfolio
            </p>
            <h2 className="mt-1 font-serif text-xl text-foreground">
              Property status
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Distribution of projects by current status.
            </p>
          </header>

          {propertiesQuery.isPending ? (
            <div className="mt-4 h-[260px] animate-pulse rounded-lg bg-muted" />
          ) : properties.length === 0 ? (
            <p className="mt-4 flex h-[260px] items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              No properties available yet.
            </p>
          ) : (
            <>
              <div className="relative mt-2 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={4}
                      stroke="none"
                      animationDuration={1000}
                      animationBegin={150}
                      animationEasing="ease-out"
                      isAnimationActive
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={statusColors[entry.name]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      wrapperStyle={{ zIndex: 50 }}
                      position={{ x: 12, y: 100 }}
                      formatter={(value, name) => [
                        `${numberFormatter.format(Number(value))} properties`,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif text-3xl leading-none text-foreground">
                    {properties.length}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Total
                  </span>
                </div>
              </div>
              <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                {statusData.map((entry) => (
                  <li key={entry.name} className="inline-flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: statusColors[entry.name] }}
                    />
                    {entry.name}
                    <span className="font-semibold text-foreground">
                      {entry.value}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>

        <article
          className="dashboard-rise rounded-xl border border-border bg-card p-5 sm:p-6"
          style={{ animationDelay: "200ms" }}
        >
          <header>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              Traffic
            </p>
            <h2 className="mt-1 font-serif text-xl text-foreground">
              Visits in the last 7 days
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {numberFormatter.format(visits?.today ?? 0)} visitors today ·{" "}
              {numberFormatter.format(visits?.total ?? 0)} total visits
            </p>
          </header>

          {visitsQuery.isPending ? (
            <div className="mt-4 h-[300px] animate-pulse rounded-lg bg-muted" />
          ) : (
            <div className="mt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={visitData}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="visitsFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#d5bb8c"
                        stopOpacity={0.55}
                      />
                      <stop
                        offset="100%"
                        stopColor="#d5bb8c"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    wrapperStyle={{ zIndex: 50 }}
                    labelStyle={{ color: "var(--foreground)" }}
                    formatter={(value) => [
                      `${numberFormatter.format(Number(value))} visits`,
                      "Visits",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="visits"
                    stroke="#9b8054"
                    strokeWidth={2.5}
                    fill="url(#visitsFill)"
                    dot={{ r: 4, fill: "#9b8054", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#9b8054", strokeWidth: 3, stroke: "var(--card)" }}
                    animationDuration={1200}
                    animationBegin={250}
                    animationEasing="ease-out"
                    isAnimationActive
                  />
                </AreaChart>
              </ResponsiveContainer>
              {!hasVisits && (
                <p className="mt-1 text-center text-xs text-muted-foreground">
                  Visit data will appear here as visitors browse the public site.
                </p>
              )}
            </div>
          )}
        </article>
      </section>

      <section
        className="dashboard-rise rounded-xl border border-border bg-card p-5 sm:p-6"
        style={{ animationDelay: "280ms" }}
      >
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
            Inventory
          </p>
          <h2 className="mt-1 font-serif text-xl text-foreground">
            Properties by type
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            How your listings are split across residential, commercial, and land.
          </p>
        </header>

        {propertiesQuery.isPending ? (
          <div className="mt-4 h-[240px] animate-pulse rounded-lg bg-muted" />
        ) : properties.length === 0 ? (
          <p className="mt-4 flex h-[240px] items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
            Add a property to see the type breakdown.
          </p>
        ) : (
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={typeData}
                margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={tooltipStyle}
                  wrapperStyle={{ zIndex: 50 }}
                  formatter={(value, name) => [
                    `${numberFormatter.format(Number(value))} properties`,
                    String(name),
                  ]}
                />
                <Bar
                  dataKey="value"
                  name="Properties"
                  radius={[6, 6, 0, 0]}
                  animationDuration={950}
                  animationBegin={300}
                  animationEasing="ease-out"
                  isAnimationActive
                >
                  {typeData.map((entry) => (
                    <Cell key={entry.name} fill={typeColors[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section
        aria-label="Dashboard quick links"
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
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
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary-text">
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
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-text">
          <ShieldCheck size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Secure admin session
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            This dashboard verifies your administrator session with the
            City Light Properties Ltd. API before showing its contents.
          </p>
        </div>
      </section>
    </div>
  );
}
