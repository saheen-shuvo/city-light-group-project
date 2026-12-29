"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AdminChatConfirmDialog,
  AdminChatError,
  AdminChatHeader,
  formatChatDate,
} from "@/components/admin/admin-chat-shared";
import { Button } from "@/components/ui/button";
import { useChatOverview, useCleanUpChatData } from "@/hooks/use-admin-chat";

export default function AdminAssistantOverviewPage() {
  const { data, isPending, isError, isFetching, refetch } = useChatOverview();
  const cleanUp = useCleanUpChatData();
  const [isConfirming, setIsConfirming] = useState(false);

  const stats = [
    { label: "Total visitors", value: data?.totalVisitors },
    { label: "New today", value: data?.newToday },
    { label: "Active sessions", value: data?.activeSessions },
  ];
  const retention =
    data && data.retentionDays > 0
      ? `Visitors inactive for ${data.retentionDays} days are deleted, as are sales leads untouched for that long with no follow-up ahead.`
      : "Visitors and sales leads are kept until deleted by hand.";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <AdminChatHeader
        title="Overview"
        description="People who registered to chat with City Light AI."
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      {isError ? (
        <AdminChatError
          message="Could not load the assistant overview."
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <dl className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
                <dt className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="mt-2 font-serif text-3xl tabular-nums text-foreground">
                  {isPending ? (
                    <span className="block h-9 w-16 animate-pulse rounded bg-muted">
                      <span className="sr-only">Loading</span>
                    </span>
                  ) : (
                    stat.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <section className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold text-foreground">
                Recent registrations
              </h2>
              <Link
                href="/dashboard/admin/ai-assistant/visitors"
                className="text-xs font-semibold text-primary-text underline underline-offset-4"
              >
                All visitors
              </Link>
            </div>
            {isPending && (
              <p role="status" className="px-5 py-8 text-sm text-muted-foreground">
                Loading registrations…
              </p>
            )}
            {data && data.recent.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-muted-foreground">
                No one has registered yet.
              </p>
            )}
            <ul>
              {data?.recent.map((visitor) => (
                <li
                  key={visitor.id}
                  className="flex flex-col gap-1 border-b border-border px-5 py-3 last:border-b-0 sm:flex-row sm:justify-between"
                >
                  <span className="min-w-0 break-words text-sm font-medium text-foreground">
                    {visitor.fullName}
                    <span className="ml-3 font-normal text-muted-foreground">
                      {visitor.phone}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatChatDate(visitor.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {data && (
            <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Data retention
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {retention} Chat sessions expire after {data.sessionDays} days.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsConfirming(true)}
                className="h-9 border-border text-primary-text"
              >
                Run cleanup
              </Button>
            </section>
          )}
        </>
      )}

      <AdminChatConfirmDialog
        open={isConfirming}
        title="Run cleanup"
        description={`This removes expired sessions now. ${retention} Deleted data cannot be recovered.`}
        confirmLabel="Run cleanup"
        onClose={() => setIsConfirming(false)}
        onConfirm={async () => {
          const result = await cleanUp.mutateAsync();
          toast.success(
            `Removed ${result.visitors} visitor(s), ${result.sessions} expired session(s) and ${result.leads} old lead(s).`,
          );
        }}
      />
    </div>
  );
}
