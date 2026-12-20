import { AdminReviewForm } from "@/components/admin/admin-review-form";

export default function AdminAddReviewsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Admin workspace
        </p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
          Add review
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Upload an image of a customer review. The image is saved to
          public/images/reviews and can be displayed on the public website.
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <AdminReviewForm />
      </section>
    </div>
  );
}
