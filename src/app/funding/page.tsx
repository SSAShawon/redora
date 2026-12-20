"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useToast } from "@/components/ui/ToastProvider";
import {
  DropletIcon,
  HeartHandshakeIcon,
  InfoIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface RecentContribution {
  id: string;
  contributorName: string;
  amount: number;
  message: string;
  createdAt: string;
}

interface FundingStats {
  totalAmount: number;
  totalContributions: number;
  averageContribution: number;
  recentContributions: RecentContribution[];
}

function formatCurrency(value: number) {
  return `৳${Math.round(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function FundingPage() {
  const toast = useToast();
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [stats, setStats] = useState<FundingStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [amountInput, setAmountInput] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetch(`${API_URL}/api/funding/stats`, {
        method: "GET",
        cache: "no-store",
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Failed to load funding statistics."
        );
      }

      const data = payload.data ?? {};

      setStats({
        totalAmount: Number(data.totalAmount) || 0,
        totalContributions: Number(data.totalContributions) || 0,
        averageContribution: Number(data.averageContribution) || 0,
        recentContributions: Array.isArray(data.recentContributions)
          ? (data.recentContributions as RecentContribution[])
          : [],
      });
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading funding data."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchStats());
  }, [fetchStats]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const amount = Number(amountInput);

    if (!Number.isFinite(amount) || amount < 1 || amount > 1_000_000) {
      setFormError("Enter a contribution amount between ৳1 and ৳1,000,000.");
      return;
    }

    if (messageInput.trim().length > 300) {
      setFormError("Message must be 300 characters or fewer.");
      return;
    }

    setFormError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/funding`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          message: messageInput.trim(),
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Failed to record your contribution."
        );
      }

      setAmountInput("");
      setMessageInput("");
      toast.success(
        "Contribution recorded",
        `Thank you! Your contribution of ${formatCurrency(amount)} has been added to the funding ledger.`
      );

      await fetchStats();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to record your contribution.";
      setFormError(message);
      toast.error("Contribution not recorded", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const recentContributions = stats?.recentContributions ?? [];
  const isLoggedIn = Boolean(session?.user);

  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow="Community Funding"
            title="Support REDORA's life-saving operations"
            description="Voluntary contributions help fund community blood drives, donor outreach, and rapid emergency coordination."
            badge={
              <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
                Live Funding Data
              </span>
            }
          />

          {loadError ? (
            <div
              role="alert"
              className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-[#F0C4CB] bg-[#FDECEE] p-4 text-sm text-crimson sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="font-medium">{loadError}</span>
              <button
                type="button"
                onClick={() => void fetchStats()}
                className="btn btn-secondary btn-sm shrink-0"
              >
                Try Again
              </button>
            </div>
          ) : null}

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Contributions"
              value={stats ? formatCurrency(stats.totalAmount) : "—"}
              badgeText="Live Data"
              helperText={
                stats
                  ? stats.totalContributions > 0
                    ? "Sum of all recorded contributions"
                    : "No contributions recorded yet"
                  : "Loading funding ledger..."
              }
              icon={<WalletIcon className="h-5 w-5" />}
              accent="burgundy"
            />
            <StatCard
              label="Supporters"
              value={stats ? stats.totalContributions : "—"}
              badgeText="Live Data"
              helperText="Recorded contribution entries"
              icon={<UsersIcon className="h-5 w-5" />}
            />
            <StatCard
              label="Average Contribution"
              value={stats ? formatCurrency(stats.averageContribution) : "—"}
              badgeText="Live Data"
              helperText="Calculated from recorded contributions"
              icon={<HeartHandshakeIcon className="h-5 w-5" />}
            />
            <StatCard
              label="Operational Focus"
              value="100% Care"
              badgeText="Platform Goal"
              helperText="Screening awareness, donor matching & hospital coordination"
              icon={<DropletIcon className="h-5 w-5" />}
              accent="neutral"
            />
          </div>

          <div
            role="note"
            className="mt-8 flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-4 text-xs text-muted"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <p className="leading-relaxed">
              Online payment processing is not enabled yet. Contributions
              submitted on this page are recorded as pledges in
              REDORA&apos;s funding ledger and shown in the live totals above.
              No card or mobile banking payment is processed here.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Recent contributions */}
            <section
              aria-labelledby="recent-contributions-heading"
              className="lg:col-span-7"
            >
              <div className="card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="recent-contributions-heading"
                    className="font-display text-lg font-semibold text-ink"
                  >
                    Recent Contributions
                  </h2>
                  <span className="rounded-full border border-mist bg-ivory px-2.5 py-0.5 font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
                    Latest 5
                  </span>
                </div>

                {isLoading && !stats ? (
                  <div className="mt-6">
                    <LoadingState label="Loading funding contributions..." />
                  </div>
                ) : recentContributions.length === 0 ? (
                  <div className="mt-6">
                    <EmptyState
                      title="No contributions recorded yet"
                      description="Recorded community contributions will appear here as soon as supporters add one."
                      icon={<HeartHandshakeIcon className="h-6 w-6" />}
                    />
                  </div>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {recentContributions.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-3 rounded-2xl border border-mist-soft bg-ivory/60 p-4 transition-colors duration-200 hover:bg-ivory"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush text-sm font-bold text-burgundy"
                        >
                          {(item.contributorName || "S")
                            .charAt(0)
                            .toUpperCase()}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                            <p className="text-sm font-semibold text-ink">
                              {item.contributorName || "REDORA Supporter"}
                            </p>
                            <p className="font-display text-sm font-semibold text-burgundy tabular-nums">
                              {formatCurrency(item.amount)}
                            </p>
                          </div>

                          {item.message ? (
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              {item.message}
                            </p>
                          ) : null}

                          {item.createdAt ? (
                            <p className="mt-1.5 font-mono text-[0.625rem] tracking-wide text-muted uppercase">
                              {formatDate(item.createdAt)}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Contribution form */}
            <aside
              aria-labelledby="record-contribution-heading"
              className="lg:col-span-5"
            >
              <div className="card p-5 sm:p-6">
                <h2
                  id="record-contribution-heading"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Record a Contribution
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Share the amount you would like to contribute to REDORA.
                  Your name from your account is attached to the entry.
                </p>

                {sessionLoading ? (
                  <p className="mt-5 text-xs text-muted">
                    Checking your account session...
                  </p>
                ) : isLoggedIn ? (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="funding-amount"
                        className="field-label"
                      >
                        Contribution Amount (BDT){" "}
                        <span className="text-crimson" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <input
                        id="funding-amount"
                        name="amount"
                        type="number"
                        inputMode="decimal"
                        min="1"
                        max="1000000"
                        step="1"
                        required
                        placeholder="e.g. 1000"
                        value={amountInput}
                        onChange={(event) => {
                          setAmountInput(event.target.value);
                          if (formError) setFormError("");
                        }}
                        aria-invalid={Boolean(formError)}
                        aria-describedby={
                          formError ? "funding-form-error" : undefined
                        }
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="funding-message"
                        className="field-label"
                      >
                        Message (optional)
                      </label>
                      <textarea
                        id="funding-message"
                        name="message"
                        rows={3}
                        maxLength={300}
                        placeholder="Add a short note with your contribution..."
                        value={messageInput}
                        onChange={(event) => {
                          setMessageInput(event.target.value);
                          if (formError) setFormError("");
                        }}
                        className="input-field resize-y"
                      />
                      <p className="mt-1 text-right text-[0.6875rem] text-muted">
                        {messageInput.trim().length}/300
                      </p>
                    </div>

                    {formError ? (
                      <p
                        id="funding-form-error"
                        role="alert"
                        className="rounded-xl border border-[#F0C4CB] bg-[#FDECEE] px-4 py-2.5 text-xs font-medium text-crimson"
                      >
                        {formError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn btn-primary w-full disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                          />
                          Recording...
                        </>
                      ) : (
                        "Record Contribution"
                      )}
                    </button>

                    <p className="text-[0.6875rem] leading-relaxed text-muted">
                      This records your pledge in the funding ledger. It does
                      not charge your account or process a payment.
                    </p>
                  </form>
                ) : (
                  <div className="mt-5 space-y-4">
                    <p className="text-sm leading-relaxed text-muted">
                      Sign in to your REDORA account to record a
                      contribution so it can be linked to your verified
                      profile.
                    </p>

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <Link href="/login" className="btn btn-primary">
                        Sign In
                      </Link>
                      <Link href="/register" className="btn btn-secondary">
                        Create Account
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
