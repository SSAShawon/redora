"use client";

import { useMemo, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { extractSessionUserProfile } from "@/lib/auth-helpers";
import {
  DEMO_FUNDING_GOAL_BDT,
  type DemoFundingRecord,
  type FundingPaymentMethod,
} from "@/lib/mock-data/funding";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Pagination } from "@/components/ui/Pagination";
import { FormInput } from "@/components/ui/FormInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/ToastProvider";
import {
  DropletIcon,
  HeartHandshakeIcon,
  InfoIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/Icons";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];
const PAYMENT_METHODS: FundingPaymentMethod[] = [
  "Card",
  "bKash",
  "Nagad",
  "Bank Transfer",
];
const PAGE_SIZE = 5;

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

export default function FundingPage() {
  const { fundingRecords, addFundingRecord } = useRedoraDemo();
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const sessionUser = extractSessionUserProfile(
    session?.user as Record<string, unknown> | undefined
  );

  const [selectedPreset, setSelectedPreset] = useState<number | null>(1000);
  const [customAmount, setCustomAmount] = useState("1000");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<FundingPaymentMethod>("Card");
  const [note, setNote] = useState("");

  const [historySearch, setHistorySearch] = useState("");
  const [historyPage, setHistoryPage] = useState(1);

  const activeName = sessionUser ? sessionUser.name : guestName;
  const activeEmail = sessionUser ? sessionUser.email : guestEmail;

  const stats = useMemo(() => {
    const total = fundingRecords.reduce((acc, r) => acc + r.amountBdt, 0);
    const count = fundingRecords.length;
    const avg = count > 0 ? Math.round(total / count) : 0;
    const progressPct = Math.min(
      100,
      Math.round((total / DEMO_FUNDING_GOAL_BDT) * 100)
    );
    return { total, count, avg, progressPct };
  }, [fundingRecords]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return fundingRecords;
    return fundingRecords.filter((item) =>
      `${item.supporterName} ${item.method} ${item.note} ${item.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [fundingRecords, historySearch]);

  const safePage = Math.min(
    historyPage,
    Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE))
  );

  const paginatedHistory = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredHistory.slice(start, start + PAGE_SIZE);
  }, [filteredHistory, safePage]);

  const handleSelectPreset = (amount: number) => {
    setSelectedPreset(amount);
    setCustomAmount(String(amount));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const numericAmount = Number(customAmount);
    if (!Number.isFinite(numericAmount) || numericAmount < 50) {
      toast.warning(
        "Invalid amount",
        "Please enter a contribution amount of at least ৳50."
      );
      return;
    }

    if (!activeName.trim()) {
      toast.warning("Supporter name required", "Please enter a supporter name.");
      return;
    }

    if (!activeEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeEmail)) {
      toast.warning(
        "Invalid email",
        "Please enter a valid email address."
      );
      return;
    }

    addFundingRecord({
      supporterName: `${activeName.trim()} (Demo)`,
      amountBdt: Math.round(numericAmount),
      method: paymentMethod,
      note: note.trim() || "Community blood donation platform support",
    });

    toast.success(
      "Demo contribution recorded",
      `${formatBdt(Math.round(numericAmount))} via ${paymentMethod} added to the demo history. No real payment was processed.`,
      { duration: 7000 }
    );
    setNote("");
    if (!sessionUser) {
      setGuestName("");
      setGuestEmail("");
    }
    setHistoryPage(1);
  };

  const columns: DataTableColumn<DemoFundingRecord>[] = [
    {
      key: "supporter",
      header: "Supporter",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.supporterName}</p>
          <p className="text-xs text-muted">{row.note}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-display font-semibold text-burgundy">
          {formatBdt(row.amountBdt)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method (Demo)",
      render: (row) => (
        <span className="text-xs font-medium text-ink">{row.method}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "date",
      header: "Date",
      render: (row) => (
        <span className="text-xs whitespace-nowrap text-muted">
          {row.date}
        </span>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col text-ink">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow="Community Funding"
            title="Support REDORA's life-saving operations"
            description="Voluntary contributions help fund community blood drives, donor outreach, and rapid emergency coordination. All figures below are demonstration data while payment gateway integration is pending."
            badge={
              <span className="rounded-full border border-mist bg-white px-3 py-1 font-mono text-[0.6875rem] font-semibold tracking-wide text-burgundy">
                Demonstration Mode Only
              </span>
            }
          />

          {/* Demo stats */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Funding (Demo)"
              value={formatBdt(stats.total)}
              badgeText="Demo Data"
              helperText={`Target goal: ${formatBdt(DEMO_FUNDING_GOAL_BDT)} (${stats.progressPct}%)`}
              icon={<WalletIcon className="h-5 w-5" />}
              accent="burgundy"
            />
            <StatCard
              label="Demo Supporters"
              value={stats.count}
              badgeText="Demo Data"
              helperText="Sample contribution entries shown below"
              icon={<UsersIcon className="h-5 w-5" />}
            />
            <StatCard
              label="Average Contribution"
              value={formatBdt(stats.avg)}
              badgeText="Demo Data"
              helperText="Calculated from current demo history"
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

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Contribution form */}
            <section
              aria-labelledby="funding-form-heading"
              className="min-w-0 lg:col-span-5"
            >
              <form
                onSubmit={handleSubmit}
                noValidate
                className="card rounded-3xl p-6 sm:p-7"
              >
                <div className="border-b border-mist-soft pb-4">
                  <h2
                    id="funding-form-heading"
                    className="display-heading text-xl"
                  >
                    Make a demo contribution
                  </h2>
                  <p className="mt-1.5 text-xs text-muted">
                    Simulates a contribution locally without real payment
                    processing.
                  </p>
                </div>

                {/* Preset amounts */}
                <div className="mt-5">
                  <span className="field-label">Select Amount (BDT)</span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PRESET_AMOUNTS.map((amt) => {
                      const active = selectedPreset === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handleSelectPreset(amt)}
                          aria-pressed={active}
                          className={`rounded-xl border px-3 py-2.5 font-mono text-sm font-semibold transition-all duration-200 ${
                            active
                              ? "-translate-y-0.5 border-crimson bg-crimson text-white shadow-[0_12px_24px_-14px_rgba(185,28,53,0.7)]"
                              : "border-[#E8D5D8] bg-ivory text-ink hover:-translate-y-px hover:border-crimson hover:bg-blush-soft"
                          }`}
                        >
                          {formatBdt(amt)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <FormInput
                    id="funding-amount"
                    label="Custom Amount (BDT)"
                    type="number"
                    min={50}
                    required
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setSelectedPreset(null);
                    }}
                  />

                  <FormInput
                    id="funding-name"
                    label="Donor Name"
                    required
                    readOnly={Boolean(sessionUser)}
                    value={activeName}
                    placeholder="Enter your name"
                    onChange={(e) => setGuestName(e.target.value)}
                    helperText={
                      sessionUser
                        ? "Populated from your active Better Auth session."
                        : undefined
                    }
                  />

                  <FormInput
                    id="funding-email"
                    label="Email Address"
                    type="email"
                    required
                    readOnly={Boolean(sessionUser)}
                    value={activeEmail}
                    placeholder="you@example.com"
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />

                  {/* Payment method */}
                  <div>
                    <span className="field-label">
                      Payment Method (Demonstration Only)
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {PAYMENT_METHODS.map((method) => {
                        const selected = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            aria-pressed={selected}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                              selected
                                ? "-translate-y-0.5 border-burgundy bg-blush text-burgundy shadow-[0_10px_22px_-14px_rgba(143,24,48,0.55)]"
                                : "border-[#E8D5D8] bg-white text-ink hover:-translate-y-px hover:border-mist hover:bg-ivory"
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <FormInput
                    id="funding-note"
                    label="Contribution Note (Optional)"
                    value={note}
                    placeholder="e.g., Supporting rural blood drives"
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-mist bg-ivory p-3 text-[11px] leading-relaxed text-muted">
                  <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson" />
                  <span>
                    Demonstration Only: Payment processing is not active. No
                    charges or financial transactions occur.
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block mt-5"
                >
                  Simulate Demo Contribution
                </button>
              </form>
            </section>

            {/* Funding history */}
            <section
              aria-labelledby="funding-history-heading"
              className="min-w-0 space-y-5 lg:col-span-7"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2
                    id="funding-history-heading"
                    className="display-heading text-xl"
                  >
                    Funding history (Demo)
                  </h2>
                  <p className="mt-1.5 text-xs text-muted">
                    Illustrative contribution log showing payment methods and
                    status indicators.
                  </p>
                </div>

                <SearchInput
                  id="funding-history-search"
                  placeholder="Search supporter or method..."
                  value={historySearch}
                  onChange={(val) => {
                    setHistorySearch(val);
                    setHistoryPage(1);
                  }}
                  className="w-full sm:w-64"
                />
              </div>

              <DataTable
                columns={columns}
                data={paginatedHistory}
                rowKey={(row) => row.id}
                emptyState={
                  <EmptyState
                    title="No matching contributions"
                    description="Try clearing the search query to see all demo funding records."
                  />
                }
              />

              <Pagination
                currentPage={safePage}
                totalItems={filteredHistory.length}
                pageSize={PAGE_SIZE}
                onPageChange={setHistoryPage}
              />
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
