import { ConstructionStatusForm } from "@/components/admin/construction-status-form";

export default function AdminAddConstructionStatusPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Admin workspace
        </p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
          Add construction status
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Publish construction progress for a property. Set the overall phase,
          an optional project note, and the completion percentage for each of
          the 28 construction stages.
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <ConstructionStatusForm />
      </section>
    </div>
  );
}
