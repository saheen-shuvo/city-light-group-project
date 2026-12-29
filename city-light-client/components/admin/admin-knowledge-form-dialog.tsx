"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSaveKnowledge } from "@/hooks/use-admin-knowledge";
import {
  knowledgeCategories,
  type KnowledgeCategory,
  type KnowledgeEntry,
} from "@/lib/admin-knowledge-service";

const fieldClass =
  "w-full rounded-lg border border-input bg-background px-2.5 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

const languages = [
  { suffix: "En", name: "English", lang: "en" },
  { suffix: "Bn", name: "Bengali", lang: "bn" },
] as const;

/** Mount it only while open, so each edit starts from the saved values. */
export function AdminKnowledgeFormDialog({
  entry,
  onClose,
}: {
  entry: KnowledgeEntry | null;
  onClose: () => void;
}) {
  const save = useSaveKnowledge();
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim() || null;
    const content = {
      category: data.get("category") as KnowledgeCategory,
      titleEn: value("titleEn"),
      contentEn: value("contentEn"),
      titleBn: value("titleBn"),
      contentBn: value("contentBn"),
      keywords: value("keywords"),
      isPublished: data.get("isPublished") === "on",
    };

    setError("");
    try {
      await save.mutateAsync({ id: entry?.id, content });
      toast.success(entry ? "Entry updated." : "Entry created.");
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save. Please try again.",
      );
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-foreground">
            {entry ? "Edit entry" : "New entry"}
          </DialogTitle>
          <DialogDescription>
            Fill in English, Bengali or both. The assistant quotes published
            entries, so write only confirmed facts.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1 text-sm font-medium">
            <span>Category</span>
            <select
              name="category"
              defaultValue={entry?.category ?? "FAQ"}
              className={fieldClass}
            >
              {knowledgeCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>

          {languages.map(({ suffix, name, lang }) => (
            <fieldset key={suffix} className="space-y-2">
              <legend className="text-sm font-semibold">{name}</legend>
              <Input
                name={`title${suffix}`}
                lang={lang}
                aria-label={`${name} title or question`}
                placeholder="Title or question"
                maxLength={200}
                defaultValue={entry?.[`title${suffix}`] ?? ""}
                className="h-10"
              />
              <textarea
                name={`content${suffix}`}
                lang={lang}
                aria-label={`${name} answer`}
                placeholder="Answer"
                rows={4}
                maxLength={2000}
                defaultValue={entry?.[`content${suffix}`] ?? ""}
                className={fieldClass}
              />
            </fieldset>
          ))}

          <label className="block space-y-1 text-sm font-medium">
            <span>Extra search words (optional)</span>
            <Input
              name="keywords"
              maxLength={500}
              defaultValue={entry?.keywords ?? ""}
              placeholder="Words visitors might use, in either language"
              className="h-10 font-normal"
            />
          </label>
          <p className="text-xs text-muted-foreground">
            The first 600 characters of an answer reach the assistant.
          </p>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={entry?.isPublished ?? false}
              className="size-4 accent-primary"
            />
            Published
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={save.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
