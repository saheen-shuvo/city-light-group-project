"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AdminChatError,
  AdminChatHeader,
} from "@/components/admin/admin-chat-shared";
import { fieldClassName } from "@/components/admin/admin-lead-dialog";
import { useChatAnalytics } from "@/hooks/use-admin-chat";
import type { ChatAnalytics } from "@/lib/admin-chat-service";
import { leadStatusLabels, leadTypeLabels } from "@/lib/admin-lead-service";

const DAY_MS = 24 * 60 * 60 * 1000;
const number = new Intl.NumberFormat("en-US");

/** A Dhaka calendar date, `back` days before today. */
const dhakaDay = (back = 0) =>
  new Date(Date.now() - back * DAY_MS).toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });

const percent = (part: number, whole: number) =>
  `${whole > 0 ? Math.round((part / whole) * 100) : 0}%`;

function Ranking({
  title,
  empty,
  rows,
}: {
  title: string;
  empty: string;
  rows: { name: string; count: number }[];
}) {
  const most = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {rows.map((row) => (
            <li key={row.name} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{row.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {number.format(row.count)}
                </span>
              </div>
              <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(row.count / most) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Report({ data }: { data: ChatAnalytics }) {
  const speed = data.responseTimes;
  const cards: [string, string, string][] = [
    ["Visitors", number.format(data.visitors), "Registered to chat"],
    ["Conversations", number.format(data.conversations), `${number.format(data.answers)} questions answered`],
    ["Leads", number.format(data.leads), "Requests to be contacted"],
    ["Conversion", percent(data.convertedVisitors, data.visitors), `${data.convertedVisitors} of ${data.visitors} visitors asked for contact`],
    ["Unanswered", number.format(data.unanswered), "Nothing to answer with"],
    ["Fallback rate", percent(data.fallbacks, data.answers), "Includes searches with no match"],
    ["AI requests", number.format(data.aiCalls), `${percent(data.aiCalls, data.answers)} per answer`],
    [
      "Average response",
      `${number.format(data.averageResponseMs ?? 0)} ms`,
      data.answers === 0
        ? "No answers yet"
        : `${percent((speed.lt500 ?? 0) + (speed.lt2000 ?? 0), data.answers)} under 2 seconds`,
    ],
  ];
  const rows = (items: { key: string; count: number }[], labels: Record<string, string>) =>
    items.map((item) => ({ name: labels[item.key] ?? item.key, count: item.count }));

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value, helper]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-2 font-serif text-3xl tabular-nums text-foreground">{value}</dd>
            <dd className="mt-2 text-xs text-muted-foreground">{helper}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">
          Conversations and leads by day
        </h2>
        {/* The figures behind the chart, for screen readers. */}
        <p className="sr-only">
          {data.conversations} conversations and {data.leads} leads between {data.from} and {data.to}.
        </p>
        <div aria-hidden="true" className="mt-4 h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.daily} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="day"
                tickFormatter={(day: string) => day.slice(5)}
                minTickGap={24}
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
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  fontSize: "12px",
                }}
              />
              <Area type="monotone" dataKey="conversations" name="Conversations" stroke="#3f6b58" fill="#3f6b58" fillOpacity={0.15} />
              <Area type="monotone" dataKey="leads" name="Leads" stroke="#9b8054" fill="#d5bb8c" fillOpacity={0.35} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ul className="mt-2 flex justify-center gap-5 text-xs text-muted-foreground">
          <li><span className="mr-2 inline-block size-2.5 rounded-full bg-[#3f6b58]" />Conversations</li>
          <li><span className="mr-2 inline-block size-2.5 rounded-full bg-[#d5bb8c]" />Leads</li>
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Ranking title="Locations asked about" empty="No location was asked about." rows={data.locations} />
        <Ranking title="Projects asked about" empty="No single project was asked about." rows={data.projects} />
        <Ranking title="Leads by request" empty="No leads in this period." rows={rows(data.leadTypes, leadTypeLabels)} />
        <Ranking title="Leads by current status" empty="No leads in this period." rows={rows(data.leadStatuses, leadStatusLabels)} />
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">
          Repeated unanswered questions
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Shown once three conversations have asked the same thing. Add the answer to the knowledge base.
        </p>
        {data.questions.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">None yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {data.questions.map((item) => (
              <li key={item.question} className="flex justify-between gap-3 py-2 text-sm">
                <span className="min-w-0 break-words">{item.question}</span>
                <span className="tabular-nums text-muted-foreground">{item.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminAssistantAnalyticsPage() {
  const [range, setRange] = useState(() => ({ from: dhakaDay(29), to: dhakaDay() }));
  const { data, isPending, isError, isFetching, refetch } = useChatAnalytics(range);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <AdminChatHeader
        title="Analytics"
        description="Daily totals only. No names or contact details are shown."
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      <form
        // Re-read the inputs when a preset changes the range.
        key={`${range.from}:${range.to}`}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const from = String(form.get("from"));
          const to = String(form.get("to"));
          if (from && to && from <= to) setRange({ from, to });
        }}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:flex-wrap sm:items-end"
      >
        {(["from", "to"] as const).map((name) => (
          <label key={name} className="text-xs text-muted-foreground sm:w-44">
            {name === "from" ? "From" : "To"}
            <input type="date" name={name} required max={dhakaDay()} defaultValue={range[name]} className={`mt-1 ${fieldClassName}`} />
          </label>
        ))}
        <button type="submit" className="h-10 rounded-md border border-border px-4 text-sm font-medium text-primary-text">
          Apply
        </button>
        <div className="flex gap-2 sm:ml-auto">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRange({ from: dhakaDay(days - 1), to: dhakaDay() })}
              className="h-10 rounded-md border border-border px-3 text-xs"
            >
              {days} days
            </button>
          ))}
        </div>
      </form>

      {isError ? (
        <AdminChatError message="Could not load analytics." onRetry={() => void refetch()} />
      ) : isPending ? (
        <p role="status" className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          Loading analytics…
        </p>
      ) : (
        data && <Report data={data} />
      )}
    </div>
  );
}
