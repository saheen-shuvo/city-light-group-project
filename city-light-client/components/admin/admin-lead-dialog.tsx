"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AdminChatConfirmDialog,
  AdminChatError,
  formatChatDate,
} from "@/components/admin/admin-chat-shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useAddLeadNote,
  useDeleteLead,
  useLead,
  useLeadAssignees,
  useMarkLeadRead,
  useUpdateLead,
} from "@/hooks/use-admin-leads";
import {
  leadStatusLabels,
  leadTypeLabels,
  type LeadChanges,
  type LeadStatus,
} from "@/lib/admin-lead-service";

export const fieldClassName =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-sm";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-border py-2.5 last:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 whitespace-pre-line break-words text-sm font-medium text-foreground">
        {children}
      </dd>
    </div>
  );
}

export function AdminLeadDialog({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const { data: lead, isError, refetch } = useLead(id);
  const { data: assignees = [] } = useLeadAssignees();
  const update = useUpdateLead(id);
  const addNote = useAddLeadNote(id);
  const remove = useDeleteLead(id);
  const [note, setNote] = useState("");
  const { mutate: markRead } = useMarkLeadRead();
  const isUnread = lead?.readAt === null;

  useEffect(() => {
    if (isUnread) markRead(id);
  }, [id, isUnread, markRead]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const change = (changes: LeadChanges) =>
    update.mutate(changes, {
      onSuccess: () => toast.success("Lead updated."),
      onError: (error) => toast.error(error.message),
    });

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="pr-8 font-serif text-2xl text-foreground">
              {lead?.fullName ?? "Lead"}
            </DialogTitle>
            <DialogDescription>
              {lead
                ? `${leadTypeLabels[lead.type]}, received ${formatChatDate(lead.createdAt)}. Contact details are not verified.`
                : "Loading…"}
            </DialogDescription>
          </DialogHeader>

          {isError && (
            <AdminChatError
              message="Could not load this lead."
              onRetry={() => void refetch()}
            />
          )}

          {lead && (
            <>
              <dl>
                <Row label="Phone">
                  <a className="underline" href={`tel:${lead.phone}`}>
                    {lead.phone}
                  </a>
                </Row>
                {lead.email && (
                  <Row label="Email">
                    <a className="underline" href={`mailto:${lead.email}`}>
                      {lead.email}
                    </a>
                  </Row>
                )}
                {lead.propertyTitle && (
                  <Row label="Property">
                    {lead.property ? (
                      <Link
                        className="underline"
                        href={`/en/properties/${encodeURIComponent(lead.property.slug)}`}
                        target="_blank"
                      >
                        {lead.propertyTitle}
                      </Link>
                    ) : (
                      lead.propertyTitle
                    )}
                  </Row>
                )}
                {lead.preferredDate && (
                  <Row label="Preferred visit date (not confirmed)">
                    {lead.preferredDate.slice(0, 10)}
                  </Row>
                )}
                {lead.message && <Row label="Message">{lead.message}</Row>}
                {lead.requirements && (
                  <Row label="Told the assistant">{lead.requirements}</Row>
                )}
                <Row label="Language">
                  {lead.locale === "bn" ? "Bangla" : "English"}
                </Row>
                <Row label="Agreed to be contacted">
                  {formatChatDate(lead.consentedAt)}
                </Row>
              </dl>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-muted-foreground">
                  Status
                  <select
                    className={`mt-1 ${fieldClassName}`}
                    value={lead.status}
                    disabled={update.isPending}
                    onChange={(event) =>
                      change({ status: event.target.value as LeadStatus })
                    }
                  >
                    {Object.entries(leadStatusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">
                  Assigned to
                  <select
                    className={`mt-1 ${fieldClassName}`}
                    value={lead.assignedTo?.id ?? ""}
                    disabled={update.isPending}
                    onChange={(event) =>
                      change({ assignedToId: event.target.value || null })
                    }
                  >
                    <option value="">Unassigned</option>
                    {/* Keeps the name of someone no longer active. */}
                    {lead.assignedTo &&
                      !assignees.some((a) => a.id === lead.assignedTo?.id) && (
                        <option value={lead.assignedTo.id}>
                          {lead.assignedTo.name}
                        </option>
                      )}
                    {assignees.map((admin) => (
                      <option key={admin.id} value={admin.id}>
                        {admin.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Its own button: a date being typed must not be saved halfway. */}
              <form
                key={lead.followUpAt ?? "none"}
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = new FormData(event.currentTarget).get("date");
                  change({ followUpAt: String(value ?? "") || null });
                }}
                className="flex items-end gap-2"
              >
                <label className="flex-1 text-xs text-muted-foreground">
                  Follow-up date
                  <input
                    type="date"
                    name="date"
                    defaultValue={lead.followUpAt?.slice(0, 10) ?? ""}
                    className={`mt-1 ${fieldClassName}`}
                  />
                </label>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={update.isPending}
                  className="h-10 border-border"
                >
                  Save date
                </Button>
              </form>

              <section aria-label="Notes and history" className="space-y-3">
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    addNote.mutate(note.trim(), {
                      onSuccess: () => setNote(""),
                      onError: (error) => toast.error(error.message),
                    });
                  }}
                >
                  <label className="text-xs text-muted-foreground">
                    Add a note
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      rows={2}
                      maxLength={2000}
                      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                    />
                  </label>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!note.trim() || addNote.isPending}
                    className="mt-2"
                  >
                    {addNote.isPending ? "Saving…" : "Save note"}
                  </Button>
                </form>
                <ul className="space-y-2">
                  {lead.notes.map((item) => (
                    <li key={item.id} className="rounded-md bg-muted/50 p-3 text-sm">
                      <p
                        className={`whitespace-pre-line break-words ${item.kind === "CHANGE" ? "text-muted-foreground" : ""}`}
                      >
                        {item.body}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.authorName}, {formatChatDate(item.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="self-start border-border text-destructive"
              >
                Delete lead
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AdminChatConfirmDialog
        open={confirmDelete}
        title="Delete lead"
        description="Delete this lead and its notes? This cannot be undone."
        confirmLabel="Delete lead"
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await remove.mutateAsync();
          toast.success("Lead deleted.");
          onClose();
        }}
      />
    </>
  );
}
