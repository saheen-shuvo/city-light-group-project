"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AdminChatConfirmDialog,
  AdminChatError,
  AdminChatHeader,
} from "@/components/admin/admin-chat-shared";
import { AdminKnowledgeFormDialog } from "@/components/admin/admin-knowledge-form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useDeleteKnowledge,
  useImportWebsiteFaq,
  useKnowledgeEntries,
  usePublishKnowledge,
} from "@/hooks/use-admin-knowledge";
import {
  knowledgeCategories,
  type KnowledgeCategory,
  type KnowledgeEntry,
  type KnowledgeFilters,
} from "@/lib/admin-knowledge-service";

const pageSize = 10;
const selectClass =
  "h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-gold";

const titleOf = (entry: KnowledgeEntry) =>
  entry.titleEn ?? entry.titleBn ?? "Untitled";

export default function AdminKnowledgePage() {
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<KnowledgeCategory | "">("");
  const [status, setStatus] = useState<KnowledgeFilters["status"] | "">("");
  // `null` is a new entry; `undefined` means the form is closed.
  const [editing, setEditing] = useState<KnowledgeEntry | null | undefined>();
  const [toDelete, setToDelete] = useState<KnowledgeEntry | null>(null);

  const publish = usePublishKnowledge();
  const remove = useDeleteKnowledge();
  const importFaq = useImportWebsiteFaq();
  const { data, isPending, isError, isFetching, refetch } = useKnowledgeEntries({
    page,
    limit: pageSize,
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
    ...(status ? { status } : {}),
  });

  const filtered = Boolean(search || category || status);
  const applySearch = (value: string) => {
    setPage(1);
    setSearch(value.trim());
  };

  const togglePublished = (entry: KnowledgeEntry) =>
    publish.mutate(
      { id: entry.id, isPublished: !entry.isPublished },
      {
        onSuccess: () =>
          toast.success(entry.isPublished ? "Unpublished." : "Published."),
        onError: (error) => toast.error(error.message),
      },
    );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      <AdminChatHeader
        title="Knowledge base"
        description="Answers the assistant may use. Property, staff and company records are read directly and need no entry here."
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={() => setEditing(null)} className="h-9">
          <Plus aria-hidden="true" />
          New entry
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={importFaq.isPending}
          onClick={() =>
            importFaq.mutate(undefined, {
              onSuccess: ({ added, skipped }) =>
                toast.success(
                  `Added ${added} draft(s); ${skipped} already there.`,
                ),
              onError: (error) => toast.error(error.message),
            })
          }
          className="h-9 border-border text-primary-text"
        >
          {importFaq.isPending ? "Importing…" : "Import website FAQ"}
        </Button>
      </div>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch(draft);
        }}
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <Input
          type="search"
          aria-label="Search entries"
          placeholder="Search entries"
          maxLength={100}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (!event.target.value) applySearch("");
          }}
          className="h-10 sm:max-w-xs"
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => {
            setPage(1);
            setCategory(event.target.value as KnowledgeCategory | "");
          }}
          className={selectClass}
        >
          <option value="">All categories</option>
          {knowledgeCategories.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Status"
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value as "published" | "draft" | "");
          }}
          className={selectClass}
        >
          <option value="">Published and drafts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <Button type="submit" variant="outline" className="h-10 border-border text-primary-text">
          Search
        </Button>
        {data && (
          <p aria-live="polite" className="text-xs text-muted-foreground sm:ml-auto">
            {data.meta.total} {data.meta.total === 1 ? "entry" : "entries"}
          </p>
        )}
      </form>

      {isPending && (
        <p
          role="status"
          className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground"
        >
          Loading entries…
        </p>
      )}

      {isError && (
        <AdminChatError
          message="Could not load the knowledge base."
          onRetry={() => void refetch()}
        />
      )}

      {!isError && data?.entries.length === 0 && (
        <p className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? "No entries match these filters." : "No entries yet."}
        </p>
      )}

      {!isError && data && data.entries.length > 0 && (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {data.entries.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-medium text-foreground">
                  {titleOf(entry)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {knowledgeCategories.find((item) => item.value === entry.category)?.label}
                  {" · "}
                  {[entry.titleEn && "English", entry.titleBn && "Bengali"]
                    .filter(Boolean)
                    .join(" + ")}
                  {" · "}
                  <span className={entry.isPublished ? "font-semibold text-primary-text" : undefined}>
                    {entry.isPublished ? "Published" : "Draft"}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={publish.isPending}
                  aria-label={`${entry.isPublished ? "Unpublish" : "Publish"} ${titleOf(entry)}`}
                  onClick={() => togglePublished(entry)}
                  className="h-9 border-border text-primary-text"
                >
                  {entry.isPublished ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Edit ${titleOf(entry)}`}
                  onClick={() => setEditing(entry)}
                  className="h-9 border-border text-primary-text"
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Delete ${titleOf(entry)}`}
                  onClick={() => setToDelete(entry)}
                  className="h-9 border-border text-destructive"
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && data.meta.totalPages > 1 && (
        <nav aria-label="Knowledge pages" className="flex items-center justify-center gap-5 pt-2">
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

      {editing !== undefined && (
        <AdminKnowledgeFormDialog entry={editing} onClose={() => setEditing(undefined)} />
      )}

      <AdminChatConfirmDialog
        open={toDelete !== null}
        title="Delete entry"
        description={`Delete "${toDelete ? titleOf(toDelete) : ""}"? This cannot be undone.`}
        confirmLabel="Delete entry"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          await remove.mutateAsync(toDelete.id);
          if (data?.entries.length === 1 && page > 1) setPage(page - 1);
          toast.success("Entry deleted.");
        }}
      />
    </div>
  );
}
