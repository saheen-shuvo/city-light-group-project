"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApiError } from "@/services/api-client";
import {
  getCurrentAdmin,
  logoutAdmin,
  type AdminProfile,
} from "@/services/admin-auth-service";

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getCurrentAdmin()
      .then((profile) => {
        if (active) {
          setAdmin(profile);
          setError("");
        }
      })
      .catch((requestError: unknown) => {
        if (!active) {
          return;
        }

        if (
          requestError instanceof ApiError &&
          (requestError.status === 401 || requestError.status === 403)
        ) {
          router.replace("/admin-login");
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to verify your admin session.",
        );
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loadAttempt, router]);

  const retrySessionCheck = useCallback(() => {
    setError("");
    setIsLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await logoutAdmin();
      router.replace("/admin-login");
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Unable to sign out. Please try again.",
      );
      setIsSigningOut(false);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f2] px-6">
        <p role="status" className="text-sm text-[#737970]">
          Verifying admin session…
        </p>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f2] px-6">
        <div className="max-w-md rounded-xl border border-[#e4e3db] bg-white p-7 text-center">
          <h1 className="font-serif text-2xl text-[#203630]">
            Dashboard unavailable
          </h1>
          <p role="alert" className="mt-3 text-sm text-[#737970]">
            {error || "Your admin session could not be verified."}
          </p>
          <button
            type="button"
            onClick={retrySessionCheck}
            className="mt-5 text-sm font-semibold text-[#29443a] underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminSidebar
          admin={admin}
          isSigningOut={isSigningOut}
          onSignOut={handleSignOut}
        />
        <SidebarInset className="min-h-svh">
          <header className="flex h-16 shrink-0 items-center gap-3 border-b border-[#e4e3db] px-4 md:px-8">
            <SidebarTrigger aria-label="Toggle admin navigation" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b8054]">
                City Light Group
              </p>
              <p className="truncate text-sm font-medium text-[#203630]">
                Admin dashboard
              </p>
            </div>
          </header>
          {error && (
            <p
              role="alert"
              className="mx-4 mt-4 rounded-md border border-[#e8d0ca] bg-[#fff7f5] px-4 py-3 text-sm text-[#783b32] md:mx-8"
            >
              {error}
            </p>
          )}
          <div className="flex-1 p-4 md:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
