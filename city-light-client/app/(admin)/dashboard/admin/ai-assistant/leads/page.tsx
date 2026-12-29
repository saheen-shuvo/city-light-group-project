"use client";

import { useState } from "react";
import {
  AdminChatError,
  AdminChatHeader,
  formatChatDate,
} from "@/components/admin/admin-chat-shared";
import {
  AdminLeadDialog,
  fieldClassName,
} from "@/components/admin/admin-lead-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLeadAssignees, useLeads } from "@/hooks/use-admin-leads";
import {
  leadStatusLabels,
  leadTypeLabels,
  type LeadFilters,
} from "@/lib/admin-lead-service";

const pageSize = 10;
const columns = [
  "Name",
  "Request",
  "Status",
  "Assigned to",
  "Follow-up",
  "Received",
];

type Filters = Omit<LeadFilters, "page" | "limit">;

export default function AdminSalesLeadsPage() {
  const [page, setPage] = useState(1);
  // Never written to the URL: a search may be a name or a number.
  const [filters, setFilters] = useState<Filters>({});
  const [draft, setDraft] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { data: assignees = [] } = useLeadAssignees();
  const { data, isPending, isError, isFetching, refetch } = useLeads({
    page,
    limit: pageSize,
    ...filters,
  });

  const apply = (change: Filters) => {
    setPage(1);
    setFilters((current) => {
      const next = { ...current, ...change };
      // Empty values are left out; the API rejects them.
      return Object.fromEntries(
        Object.entries(next).filter(([, value]) => value),
      ) as Filters;
    });
  };

  const selects: [keyof Filters, string, [string, string][]][] = [
    ["status", "All statuses", Object.entries(leadStatusLabels)],
    ["type", "All requests", Object.entries(leadTypeLabels)],
    [
      "assignedToId",
      "Anyone",
      [
        ["unassigned", "Unassigned"],
        ...assignees.map((a): [string, string] => [a.id, a.name]),
      ],
    ],
    [
      "followUp",
      "Any follow-up",
      [
        ["overdue", "Overdue"],
        ["today", "Due today"],
        ["upcoming", "Upcoming"],
      ],
    ],
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <AdminChatHeader
        title="Sales Leads"
        description="Visitors who asked to be contacted. Contact details are not verified."
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          apply({ search: draft.trim() });
        }}
        className="space-y-3 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            type="search"
            aria-label="Search by name, phone, email or property"
            placeholder="Search name, phone, email or property"
            maxLength={100}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (!event.target.value) apply({ search: "" });
            }}
            className="h-10 sm:max-w-sm"
          />
          <Button type="submit" variant="outline" className="h-10 border-border text-primary-text">
            Search
          </Button>
          {data && (
            <p aria-live="polite" className="text-xs text-muted-foreground sm:ml-auto">
              {data.meta.total} {data.meta.total === 1 ? "lead" : "leads"}
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {selects.map(([key, all, options]) => (
            <select
              key={key}
              aria-label={all}
              value={filters[key] ?? ""}
              onChange={(event) => apply({ [key]: event.target.value })}
              className={fieldClassName}
            >
              <option value="">{all}</option>
              {options.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </form>

      {isPending && (
        <p
          role="status"
          className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground"
        >
          Loading leads…
        </p>
      )}

      {isError && (
        <AdminChatError message="Could not load leads." onRetry={() => void refetch()} />
      )}

      {!isError && data?.leads.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {Object.keys(filters).length > 0
              ? "No leads match these filters."
              : "No one has asked to be contacted yet."}
          </p>
        </div>
      )}

      {!isError && data && data.leads.length > 0 && (
        <div
          role="region"
          aria-label="Leads table"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-border bg-card"
        >
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm text-muted-foreground">
              {data.leads.map((lead) => (
                <tr key={lead.id} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => setOpenId(lead.id)}
                      className="text-left font-medium text-primary-text underline underline-offset-4"
                    >
                      {lead.fullName}
                    </button>
                    {lead.readAt === null && (
                      <span className="ml-2 rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-foreground">
                        New
                      </span>
                    )}
                    <span className="block text-xs">{lead.phone}</span>
                  </td>
                  <td className="px-4 py-4">
                    {leadTypeLabels[lead.type]}
                    {lead.propertyTitle && <span className="block text-xs">{lead.propertyTitle}</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">{leadStatusLabels[lead.status]}</td>
                  <td className="px-4 py-4">{lead.assignedTo?.name ?? "—"}</td>
                  <td className="whitespace-nowrap px-4 py-4">{lead.followUpAt?.slice(0, 10) ?? "—"}</td>
                  <td className="whitespace-nowrap px-4 py-4">{formatChatDate(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <nav aria-label="Lead pages" className="flex items-center justify-center gap-5 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((current) => current - 1)}
            className="border-border text-primary-text"
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {data.meta.page} of {data.meta.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= data.meta.totalPages || isFetching}
            onClick={() => setPage((current) => current + 1)}
            className="border-border text-primary-text"
          >
            Next
          </Button>
        </nav>
      )}

      {openId && <AdminLeadDialog id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
