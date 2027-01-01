"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, KeyRound } from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { getCurrentAdmin, loginAdmin } from "@/lib/admin-auth-service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// TODO: Remove this tester shortcut before production.
const TEST_ADMIN_CREDENTIALS = {
  email: "admin@citylight.com",
  password: "Admin@123456",
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // An admin with a valid session should never see the login form.
  useEffect(() => {
    let active = true;

    getCurrentAdmin()
      .then(() => {
        if (active) {
          router.replace("/dashboard/admin");
        }
      })
      .catch(() => {
        // No active session; keep the login form available.
      });

    return () => {
      active = false;
    };
  }, [router]);

  function fillTestAdminCredentials() {
    setEmail(TEST_ADMIN_CREDENTIALS.email);
    setPassword(TEST_ADMIN_CREDENTIALS.password);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await loginAdmin(email, password);
      router.replace("/dashboard/admin");
    } catch (loginError) {
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/en"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to website
        </Link>

        <section className="rounded-xl border border-border bg-card p-7 shadow-[0_18px_48px_rgba(26,42,33,0.08)] sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-accent text-primary-text">
              <Building2 size={21} aria-hidden="true" />
            </span>
            <div>
              <p className="font-serif text-xl text-foreground">City Light</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
                Group · Admin
              </p>
            </div>
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Admin access
            </p>
            <h1 className="mt-2 font-serif text-3xl text-foreground">
              Sign in to your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Use your City Light Properties Ltd. administrator credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* TODO: Remove this tester shortcut before production. */}
            <div className="rounded-lg border border-dashed border-gold bg-secondary p-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
                Tester shortcut · temporary
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={fillTestAdminCredentials}
                className="h-9 w-full border-gold bg-card text-primary-text hover:bg-secondary"
              >
                <KeyRound aria-hidden="true" />
                Fill test admin credentials
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-email">Email address</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full bg-primary text-white hover:bg-primary-hover"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </section>
      </div>
    </main>
  );
}
