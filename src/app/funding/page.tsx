"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/ToastProvider";
import {
  CalendarIcon,
  DropletIcon,
  HeartHandshakeIcon,
  InfoIcon,
  LockIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/Icons";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const DEFAULT_BDT_PER_USD = 120;
const MIN_BDT_AMOUNT = 1;
const MAX_BDT_AMOUNT = 1_000_000;
const MAX_MESSAGE_LENGTH = 300;
const MIN_USD_CENTS = 50;
const QUICK_AMOUNTS = [500, 1000, 2500, 5000];

interface Contribution {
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
  bdtPerUsd: number;
  contributions: Contribution[];
}

function formatCurrency(value: number) {
  return `৳${Math.round(value || 0).toLocaleString("en-IN")}`;
}

function formatUsd(value: number) {
  return `$${(Number.isFinite(value) ? value : 0).toFixed(2)}`;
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

function FundingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();
  const isLoggedIn = Boolean(session?.user);

  const [stats, setStats] = useState<FundingStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [giveOpen, setGiveOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handledSessionRef = useRef<string | null>(null);
  const handledCanceledRef = useRef(false);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetch(`${API_URL}/api/funding/stats`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const payload = await response.json().catch(() => null);

      if (response.status === 401) {
        router.replace(`/login?redirect=${encodeURIComponent("/funding")}`);
        return;
      }

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Failed to load funding statistics."
        );
      }

      const data = payload.data ?? {};
      const rate = Number(data.bdtPerUsd);

      setStats({
        totalAmount: Number(data.totalAmount) || 0,
        totalContributions: Number(data.totalContributions) || 0,
        averageContribution: Number(data.averageContribution) || 0,
        bdtPerUsd: Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_BDT_PER_USD,
        contributions: Array.isArray(data.contributions)
          ? (data.contributions as Contribution[])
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
  }, [router]);

  const confirmFundingSession = useCallback(async (sessionId: string) => {
    const response = await fetch(`${API_URL}/api/funding/confirm`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.success) {
      throw new Error(
        payload?.message || "Failed to verify your Stripe payment."
      );
    }

    return payload.data as {
      alreadyRecorded: boolean;
      contribution: Contribution;
    };
  }, []);

  // Redirect guests to login, then load the private funding ledger.
  useEffect(() => {
    if (sessionLoading) return;

    if (!isLoggedIn) {
      router.replace(`/login?redirect=${encodeURIComponent("/funding")}`);
      return;
    }

    // When returning from Stripe, the payment-return effect below verifies
    // the session first and refreshes the ledger afterwards.
    if (searchParams.get("session_id")) return;

    // Start the loader from a microtask so its loading-state updates are not
    // attributed to the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => void fetchStats());
  }, [sessionLoading, isLoggedIn, router, searchParams, fetchStats]);

  // Verify the Stripe Checkout Session when redirected back after payment.
  useEffect(() => {
    if (sessionLoading || !isLoggedIn) return;

    const sessionId = searchParams.get("session_id");
    const canceled = searchParams.get("payment") === "canceled";

    if (!sessionId && !canceled) return;

    queueMicrotask(async () => {
      if (sessionId) {
        if (handledSessionRef.current === sessionId) return;
        handledSessionRef.current = sessionId;

        try {
          await confirmFundingSession(sessionId);
          toast.success(
            "Payment successful",
            "Thank you for supporting REDORA! Your contribution has been added to the funding ledger."
          );
        } catch (error) {
          toast.error(
            "Payment verification failed",
            error instanceof Error
              ? error.message
              : "We could not verify your Stripe payment. Please contact support if you were charged."
          );
        }
      } else if (canceled) {
        if (handledCanceledRef.current) return;
        handledCanceledRef.current = true;
        toast.info(
          "Payment canceled",
          "No payment was taken. You can give fund anytime."
        );
      }

      router.replace("/funding", { scroll: false });
      await fetchStats();
    });
  }, [
    sessionLoading,
    isLoggedIn,
    searchParams,
    router,
    toast,
    fetchStats,
    confirmFundingSession,
  ]);

  const bdtPerUsd = stats?.bdtPerUsd ?? DEFAULT_BDT_PER_USD;
  const minBdtAmount = Math.ceil((MIN_USD_CENTS / 100) * bdtPerUsd);
  const quickAmounts = QUICK_AMOUNTS.filter(
    (value) => value >= minBdtAmount && value <= MAX_BDT_AMOUNT
  );

  const parsedAmount = Number(amountInput);
  const usdPreview =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? parsedAmount / bdtPerUsd
      : 0;

  const contributions = useMemo(
    () => stats?.contributions ?? [],
    [stats]
  );

  const thisMonthTotal = useMemo(() => {
    const now = new Date();
    return contributions.reduce((sum, item) => {
      const date = new Date(item.createdAt);
      if (Number.isNaN(date.getTime())) return sum;
      if (
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth()
      ) {
        return sum + (Number(item.amount) || 0);
      }
      return sum;
    }, 0);
  }, [contributions]);

  const contributionColumns: DataTableColumn<Contribution>[] = [
    {
      key: "contributor",
      header: "Supporter",
      render: (row) => (
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-bold text-burgundy"
          >
            {(row.contributorName || "S").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">
              {row.contributorName || "REDORA Supporter"}
            </p>
            {row.message ? (
              <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-muted">
                {row.message}
              </p>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Fund Amount",
      className: "whitespace-nowrap",
      render: (row) => (
        <span className="font-display text-sm font-semibold text-burgundy tabular-nums">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "date",
      header: "Funding Date",
      className: "whitespace-nowrap",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
          <CalendarIcon className="h-3.5 w-3.5" />
          {formatDate(row.createdAt) || "—"}
        </span>
      ),
    },
  ];

  const openGiveModal = () => {
    setAmountInput("");
    setMessageInput("");
    setFormError("");
    setGiveOpen(true);
  };

  const closeGiveModal = () => {
    if (isSubmitting) return;
    setGiveOpen(false);
    setFormError("");
  };

  const handleGiveSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const amount = Number(amountInput);

    if (
      !Number.isFinite(amount) ||
      amount < MIN_BDT_AMOUNT ||
      amount > MAX_BDT_AMOUNT
    ) {
      setFormError(
        `Enter a contribution amount between ${formatCurrency(
          MIN_BDT_AMOUNT
        )} and ${formatCurrency(MAX_BDT_AMOUNT)}.`
      );
      return;
    }

    if (Math.round((amount / bdtPerUsd) * 100) < MIN_USD_CENTS) {
      setFormError(
        `Minimum contribution is ${formatCurrency(
          minBdtAmount
        )} (Stripe minimum charge is $0.50 USD).`
      );
      return;
    }

    if (messageInput.trim().length > MAX_MESSAGE_LENGTH) {
      setFormError(
        `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
      );
      return;
    }

    setFormError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/funding/checkout`, {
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

      if (response.status === 401) {
        router.replace(`/login?redirect=${encodeURIComponent("/funding")}`);
        return;
      }

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Failed to start Stripe checkout."
        );
      }

      const checkoutUrl = payload?.data?.url;

      if (typeof checkoutUrl !== "string" || !checkoutUrl) {
        throw new Error("Stripe did not return a checkout URL.");
      }

      toast.info(
        "Redirecting to Stripe",
        "Complete your payment securely on Stripe Checkout."
      );

      // Leave isSubmitting true while the browser navigates to Stripe.
      window.location.assign(checkoutUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to start Stripe checkout.";
      setFormError(message);
      setIsSubmitting(false);
      toast.error("Could not start payment", message);
    }
  };

  // Guests are redirected by the effect above; show a loader meanwhile.
  if (sessionLoading || !isLoggedIn) {
    return (
      <LoadingState
        label={
          sessionLoading
            ? "Checking your account session..."
            : "Redirecting to sign in..."
        }
      />
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Community Funding"
        title="Funding Ledger"
        description="Every contribution that keeps REDORA's blood drives, donor outreach, and emergency coordination running. Give fund securely through Stripe."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
            <LockIcon className="h-3.5 w-3.5" />
            Private · Members Only
          </span>
        }
        actions={
          <button
            type="button"
            onClick={openGiveModal}
            className="btn btn-primary"
          >
            <HeartHandshakeIcon className="h-4 w-4" />
            Give Fund
          </button>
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
          label="Total Funds"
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
          label="Total Contributions"
          value={stats ? stats.totalContributions : "—"}
          badgeText="Live Data"
          helperText="All funding entries in the ledger"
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
          label="This Month"
          value={stats ? formatCurrency(thisMonthTotal) : "—"}
          badgeText="Live Data"
          helperText="Contributions received this calendar month"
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
          Contributions are processed securely through Stripe Checkout.
          Payments are charged in USD and converted at the fixed ledger rate of{" "}
          {formatCurrency(bdtPerUsd)} = $1; every contribution is recorded in
          BDT in the table below.
        </p>
      </div>

      <section
        aria-labelledby="all-contributions-heading"
        className="mt-8"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="all-contributions-heading"
              className="display-heading text-xl sm:text-2xl"
            >
              All Contributions
            </h2>
            <p className="mt-1 text-xs text-muted">
              Complete list of funds given by supporters, newest first.
            </p>
          </div>
          <span className="rounded-full border border-mist bg-ivory px-2.5 py-1 font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
            {stats ? `${stats.totalContributions} Entries` : "Loading"}
          </span>
        </div>

        {isLoading && !stats ? (
          <LoadingState label="Loading funding ledger..." />
        ) : contributions.length === 0 ? (
          <EmptyState
            title="No contributions recorded yet"
            description="Be the first supporter! Click Give Fund at the top to contribute securely through Stripe."
            icon={<HeartHandshakeIcon className="h-6 w-6" />}
            action={
              <button
                type="button"
                onClick={openGiveModal}
                className="btn btn-primary"
              >
                <HeartHandshakeIcon className="h-4 w-4" />
                Give Fund
              </button>
            }
          />
        ) : (
          <DataTable<Contribution>
            columns={contributionColumns}
            data={contributions}
            rowKey={(row) => row.id}
          />
        )}
      </section>

      <Modal
        open={giveOpen}
        onClose={closeGiveModal}
        title="Give Fund"
        description="Your contribution supports REDORA's blood donation operations. Payment is processed securely by Stripe."
      >
        <form onSubmit={handleGiveSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="give-fund-amount" className="field-label">
              Contribution Amount (BDT){" "}
              <span className="text-crimson" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="give-fund-amount"
              name="amount"
              type="number"
              inputMode="decimal"
              min={minBdtAmount}
              max={MAX_BDT_AMOUNT}
              step="1"
              required
              placeholder={`e.g. ${Math.max(500, minBdtAmount)}`}
              value={amountInput}
              onChange={(event) => {
                setAmountInput(event.target.value);
                if (formError) setFormError("");
              }}
              aria-invalid={Boolean(formError)}
              aria-describedby="give-fund-conversion"
              className="input-field"
            />

            {quickAmounts.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {quickAmounts.map((value) => {
                  const active = Number(amountInput) === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setAmountInput(String(value));
                        if (formError) setFormError("");
                      }}
                      className={`rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ${
                        active
                          ? "border-crimson bg-crimson text-white"
                          : "border-mist bg-white text-ink-soft hover:border-crimson hover:text-burgundy"
                      }`}
                    >
                      {formatCurrency(value)}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div
            id="give-fund-conversion"
            className="rounded-xl border border-mist-soft bg-ivory px-3.5 py-3 text-xs leading-relaxed text-muted"
          >
            {usdPreview > 0 ? (
              <>
                Stripe will charge approximately{" "}
                <span className="font-semibold text-burgundy">
                  {formatUsd(usdPreview)}
                </span>{" "}
                USD (1 USD = {formatCurrency(bdtPerUsd)}). Your ledger entry
                will be recorded as{" "}
                <span className="font-semibold text-ink">
                  {formatCurrency(parsedAmount)}
                </span>
                .
              </>
            ) : (
              <>
                Payments are charged in USD by Stripe (1 USD ={" "}
                {formatCurrency(bdtPerUsd)}), with a minimum contribution of{" "}
                {formatCurrency(minBdtAmount)}. Your contribution is recorded
                in BDT in the funding ledger.
              </>
            )}
          </div>

          <div>
            <label htmlFor="give-fund-message" className="field-label">
              Message (optional)
            </label>
            <textarea
              id="give-fund-message"
              name="message"
              rows={3}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Add a short note with your contribution..."
              value={messageInput}
              onChange={(event) => {
                setMessageInput(event.target.value);
                if (formError) setFormError("");
              }}
              className="input-field resize-y"
            />
            <p className="mt-1 text-right text-[0.6875rem] text-muted">
              {messageInput.trim().length}/{MAX_MESSAGE_LENGTH}
            </p>
          </div>

          {formError ? (
            <p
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
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <LockIcon className="h-4 w-4" />
                Continue to Stripe Payment
              </>
            )}
          </button>

          <p className="text-[0.6875rem] leading-relaxed text-muted">
            You will be redirected to Stripe&apos;s secure checkout page to
            complete the payment. Card details are never shared with REDORA.
            Your contribution is added to the ledger automatically once the
            payment is confirmed.
          </p>
        </form>
      </Modal>
    </>
  );
}

export default function FundingPage() {
  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={<LoadingState label="Loading funding page..." />}
          >
            <FundingPageContent />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
