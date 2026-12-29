"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AdminChatConfirmDialog,
  AdminChatError,
  AdminChatHeader,
  formatChatDate,
} from "@/components/admin/admin-chat-shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatVisitors, useDeleteChatVisitor } from "@/hooks/use-admin-chat";
import type { ChatVisitor } from "@/lib/admin-chat-service";

const pageSize = 10;
const columns = ["Name", "Phone", "Email", "Registered", "Last activity"];

export default function AdminAssistantVisitorsPage() {
  const [page, setPage] = useState(1);
  // Applied on submit, not per keystroke, and never written to the URL.
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [toDelete, setToDelete] = useState<ChatVisitor | null>(null);
  const remove = useDeleteChatVisitor();

  const { data, isPending, isError, isFetching, refetch } = useChatVisitors({
    page,
    limit: pageSize,
    ...(search ? { search } : {}),
  });

  const applySearch = (value: string) => {
    setPage(1);
    setSearch(value.trim());
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <AdminChatHeader
        title="Visitors"
        description="Contact details are given by visitors and are not verified."
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch(draft);
        }}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center"
      >
        <Input
          type="search"
          aria-label="Search by name, phone or email"
          placeholder="Search name, phone or email"
          maxLength={100}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (!event.target.value) applySearch("");
          }}
          className="h-10 sm:max-w-sm"
        />
        <Button type="submit" variant="outline" className="h-10 border-border text-primary-text">
          Search
        </Button>
        {data && (
          <p aria-live="polite" className="text-xs text-muted-foreground sm:ml-auto">
            {data.meta.total} {data.meta.total === 1 ? "visitor" : "visitors"}
          </p>
        )}
      </form>

      {isPending && (
        <p
          role="status"
          className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground"
        >
          Loading visitors…
        </p>
      )}

      {isError && (
        <AdminChatError
          message="Could not load visitors."
          onRetry={() => void refetch()}
        />
      )}

      {!isError && data?.visitors.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {search ? "No visitors match this search." : "No one has registered yet."}
          </p>
        </div>
      )}

      {!isError && data && data.visitors.length > 0 && (
        <div
          role="region"
          aria-label="Visitors table"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-border bg-card"
        >
          <table className="w-full min-w-[800px] text-left">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-4 py-3 text-xs font-medium text-muted-foreground">
                    {column}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {data.visitors.map((visitor) => (
                <tr
                  key={visitor.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-4 text-sm font-medium text-foreground">
                    {visitor.fullName}
                  </td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">
                    {visitor.phone}
                  </td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">
                    {visitor.email ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                    {formatChatDate(visitor.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                    {formatChatDate(visitor.lastActivityAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Delete ${visitor.fullName}`}
                      onClick={() => setToDelete(visitor)}
                      className="h-9 border-border text-destructive"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <nav aria-label="Visitor pages" className="flex items-center justify-center gap-5 pt-2">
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

      <AdminChatConfirmDialog
        open={toDelete !== null}
        title="Delete visitor"
        description={`Delete ${toDelete?.fullName ?? "this visitor"} with their sales leads, and sign out their browser? This cannot be undone.`}
        confirmLabel="Delete visitor"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          await remove.mutateAsync(toDelete.id);
          // Do not stay on a page that no longer exists.
          if (data?.visitors.length === 1 && page > 1) setPage(page - 1);
          toast.success("Visitor deleted.");
        }}
      />
    </div>
  );
}
