"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import type { UserRole } from "@/lib/auth-helpers";
import { DEV_QA_FIXTURE_STORAGE_KEY } from "@/lib/use-dashboard-session";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";

export default function DevQaPage() {
  const router = useRouter();
  const { setDevPreviewRole } = useRedoraDemo();
  const isDev = process.env.NODE_ENV === "development";

  const launchRole = (role: UserRole) => {
    if (!isDev) return;
    window.sessionStorage.setItem(DEV_QA_FIXTURE_STORAGE_KEY, role);
    setDevPreviewRole(null);
    router.push("/dashboard");
  };

  const clearFixture = () => {
    window.sessionStorage.removeItem(DEV_QA_FIXTURE_STORAGE_KEY);
    setDevPreviewRole(null);
    router.push("/dashboard");
  };

  if (!isDev) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ivory px-4">
        <div className="max-w-md rounded-2xl border border-mist bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-ink">
            Development-Only QA Route
          </h1>
          <p className="mt-2 text-sm text-muted">
            This fixture launcher is disabled in production builds.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex rounded-xl bg-crimson px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-mist bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
          Controlled Development-Only Setup
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Dashboard Role UI QA Launcher
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Launches a local development-only UI fixture in{" "}
          <code>sessionStorage</code> so Donor, Admin, and Volunteer views can
          be verified without modifying MongoDB or Better Auth records.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => launchRole("donor")}
            className="rounded-xl bg-crimson px-4 py-3 text-sm font-semibold text-white hover:bg-burgundy"
          >
            Test Donor UI
          </button>
          <button
            type="button"
            onClick={() => launchRole("admin")}
            className="rounded-xl bg-burgundy px-4 py-3 text-sm font-semibold text-white hover:bg-crimson"
          >
            Test Admin UI
          </button>
          <button
            type="button"
            onClick={() => launchRole("volunteer")}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-800 hover:bg-indigo-100"
          >
            Test Volunteer UI
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-mist-soft pt-4 text-xs">
          <button
            type="button"
            onClick={clearFixture}
            className="font-semibold text-crimson hover:underline"
          >
            Clear Fixture &amp; Verify Redirect
          </button>
          <Link href="/" className="font-semibold text-muted hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
