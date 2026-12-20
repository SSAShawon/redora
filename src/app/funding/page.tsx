import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  DropletIcon,
  HeartHandshakeIcon,
  InfoIcon,
  UsersIcon,
  WalletIcon,
} from "@/components/ui/Icons";

export default function FundingPage() {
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
                Funding Overview
              </span>
            }
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Contributions"
              value="৳0"
              badgeText="Live Data"
              helperText="No contributions recorded yet"
              icon={<WalletIcon className="h-5 w-5" />}
              accent="burgundy"
            />
            <StatCard
              label="Supporters"
              value={0}
              badgeText="Live Data"
              helperText="Registered contribution records"
              icon={<UsersIcon className="h-5 w-5" />}
            />
            <StatCard
              label="Average Contribution"
              value="৳0"
              badgeText="Live Data"
              helperText="Calculated from contribution records"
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
            role="status"
            className="mt-8 flex items-start gap-3 rounded-2xl border border-mist bg-white px-4 py-4 text-xs text-muted"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <p className="leading-relaxed">
              Online payment processing is not enabled yet, so no contribution
              records exist. This page will display live contribution data once
              the funding API is connected.
            </p>
          </div>

          <div className="mt-8">
            <EmptyState
              title="No contributions recorded yet"
              description="Contribution history will appear here once payment integration and the funding API are available."
              icon={<HeartHandshakeIcon className="h-6 w-6" />}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
