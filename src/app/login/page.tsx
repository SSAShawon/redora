"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/api-fetch";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthShell } from "@/components/layout/AuthShell";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/ui/Icons";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  // Only allow internal relative paths to avoid open redirects.
  const redirectParam = searchParams.get("redirect");
  const redirectTarget =
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("//")
      ? redirectParam
      : "/";
  const registerHref = redirectParam
    ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
    : "/register";

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Signed-in visitors should never land on the sign-in form again.
  useEffect(() => {
    if (!sessionPending && session?.user) {
      router.replace(redirectTarget);
    }
  }, [redirectTarget, router, session, sessionPending]);

  if (!sessionPending && session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
        You&apos;re already signed in — redirecting…
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        toast.error(
          "Sign in failed",
          error.message || "Invalid email or password."
        );
        return;
      }

      // Drop any cached token from a previous account so private API calls
      // immediately request a JWT for this session.
      clearAuthToken();

      toast.success("Welcome back!", "Signing you in to REDORA.");
      router.push(redirectTarget);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      toast.error(
        "Something went wrong",
        error instanceof Error
          ? error.message
          : "Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Donor Sign In"
      title={
        <>
          Welcome back —
          <br />
          <em className="font-normal text-[#F7C9D2] italic">hope needs you.</em>
        </>
      }
      subtitle="Sign in to respond to donation requests, manage your contributions, and keep your donor profile ready for the next call."
      footer={
        <>
          New to REDORA?{" "}
          <Link
            href={registerHref}
            className="link-underline font-semibold text-crimson"
          >
            Create a donor account
          </Link>
        </>
      }
    >
      <p className="eyebrow">Sign In</p>
      <h1 className="display-heading mt-2.5 text-3xl sm:text-[2.25rem]">
        Continue your journey.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Enter your credentials to reach your workspace.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="login-email" className="field-label">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <span className="text-[0.6875rem] text-muted">
              <LockIcon className="mr-1 inline h-3 w-3 align-[-2px]" />
              Secured session
            </span>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted transition-colors duration-200 hover:bg-blush hover:text-burgundy"
            >
              {showPassword ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg btn-block"
        >
          {loading ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
              />
              Signing In…
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
          Loading sign in…
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
