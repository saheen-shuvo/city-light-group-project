import { AdminAddPropertyForm } from "@/components/admin/admin-add-property-form";

export default function AdminAddPropertiesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Admin workspace
        </p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
          Add property
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Create a new property listing. The URL slug is generated automatically
          from the title and selected location.
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <AdminAddPropertyForm />
      </section>
    </div>
  );
}
