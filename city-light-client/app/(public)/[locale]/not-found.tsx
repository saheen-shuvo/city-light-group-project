import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="text-2xl font-semibold">
        404 — Page not found / পেজটি খুঁজে পাওয়া যায়নি
      </h1>
      <Link
        href="/en"
        className="text-sm font-semibold text-primary-text underline underline-offset-4"
      >
        City Light Properties Ltd.
      </Link>
    </main>
  );
}
