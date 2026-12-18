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
import {
  CheckIcon,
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
  const [formError, setFormError] = useState("");
  const [demoSuccessMessage, setDemoSuccessMessage] = useState("");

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
    setFormError("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    setDemoSuccessMessage("");

    const numericAmount = Number(customAmount);
    if (!Number.isFinite(numericAmount) || numericAmount < 50) {
      setFormError("Please enter a contribution amount of at least ৳50.");
      return;
    }

    if (!activeName.trim()) {
      setFormError("Please enter a supporter name.");
      return;
    }

    if (!activeEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    addFundingRecord({
      supporterName: `${activeName.trim()} (Demo)`,
      amountBdt: Math.round(numericAmount),
      method: paymentMethod,
      note: note.trim() || "Community blood donation platform support",
    });

    setDemoSuccessMessage(
      `Demonstration contribution of ${formatBdt(
        Math.round(numericAmount)
      )} via ${paymentMethod} added to the demo history table. No real payment was processed.`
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
          <p className="font-semibold text-[#242124]">{row.supporterName}</p>
          <p className="text-xs text-[#77717A]">{row.note}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (row) => (
        <span className="font-bold text-[#8F1830]">
          {formatBdt(row.amountBdt)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method (Demo)",
      render: (row) => (
        <span className="text-xs font-medium text-[#242124]">{row.method}</span>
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
        <span className="text-xs text-[#77717A] whitespace-nowrap">
          {row.date}
        </span>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8F7] text-[#242124]">
      <Navbar />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageHeader
            eyebrow="Community Funding"
            title="Support REDORA's Life-Saving Operations"
            description="Voluntary contributions help fund community blood drives, donor outreach, and rapid emergency coordination. All figures below are demonstration data while payment gateway integration is pending."
            badge={
              <span className="rounded-full border border-[#F1D8DC] bg-white px-3 py-1 text-xs font-semibold text-[#8F1830]">
                Demonstration Mode Only
              </span>
            }
          />

          {/* Why Funding Matters + Demo Stats */}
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
            />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Contribution Form */}
            <section
              aria-labelledby="funding-form-heading"
              className="min-w-0 lg:col-span-5"
            >
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl border border-[#F1D8DC] bg-white p-6 shadow-sm shadow-[#8F1830]/5 sm:p-7"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#F5E4E7] pb-4">
                  <div>
                    <h2
                      id="funding-form-heading"
                      className="text-xl font-bold text-[#242124]"
                    >
                      Make a Demo Contribution
                    </h2>
                    <p className="mt-1 text-xs text-[#77717A]">
                      Simulates a contribution locally without real payment
                      processing.
                    </p>
                  </div>
                </div>

                {/* Preset Amounts */}
                <div className="mt-5">
                  <span className="mb-2 block text-sm font-medium text-[#242124]">
                    Select Amount (BDT)
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PRESET_AMOUNTS.map((amt) => {
                      const active = selectedPreset === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handleSelectPreset(amt)}
                          className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                            active
                              ? "border-[#B91C35] bg-[#B91C35] text-white"
                              : "border-[#E8D5D8] bg-[#FFF8F7] text-[#242124] hover:border-[#B91C35] hover:bg-[#FCEAEC]"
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

                  {/* Payment Method Selection UI */}
                  <div>
                    <span className="mb-2 block text-sm font-medium text-[#242124]">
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
                            className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                              selected
                                ? "border-[#8F1830] bg-[#FCEAEC] text-[#8F1830]"
                                : "border-[#E8D5D8] bg-white text-[#242124] hover:bg-[#FFF8F7]"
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

                {formError ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-[#B91C35]"
                  >
                    {formError}
                  </p>
                ) : null}

                {demoSuccessMessage ? (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
                  >
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{demoSuccessMessage}</span>
                  </div>
                ) : null}

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] p-3 text-[11px] text-[#77717A]">
                  <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C35]" />
                  <span>
                    Demonstration Only: Payment processing is not active. No
                    charges or financial transactions occur.
                  </span>
                </div>

                <button
                  type="submit"
                  className="mt-5 w-full rounded-xl bg-[#B91C35] py-3 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-colors hover:bg-[#8F1830]"
                >
                  Simulate Demo Contribution
                </button>
              </form>
            </section>

            {/* Funding History Table */}
            <section
              aria-labelledby="funding-history-heading"
              className="min-w-0 lg:col-span-7 space-y-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2
                    id="funding-history-heading"
                    className="text-xl font-bold text-[#242124]"
                  >
                    Funding History (Demo)
                  </h2>
                  <p className="mt-1 text-xs text-[#77717A]">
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
