import Link from "next/link";
import { NAV_LINKS } from "@/lib/homepage-data";
import { RedoraLogoMark } from "@/components/ui/Icons";

export function Footer() {
  return (
    <footer className="border-t border-[#F1D8DC] bg-white text-[#242124]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
            >
              <RedoraLogoMark className="h-9 w-9" />
              <div>
                <span className="block text-xl font-bold tracking-tight text-[#8F1830] leading-none">
                  REDORA
                </span>
                <span className="mt-1 block text-xs font-medium text-[#77717A]">
                  Every Drop. A New Hope.
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#77717A]">
              REDORA is a community-driven blood donation platform built to help
              patients and families connect with willing donors across local
              districts and upazilas with clarity, dignity, and care.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#242124]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#77717A] transition-colors hover:text-[#B91C35]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#242124]">
              Get Started
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/register"
                  className="text-sm text-[#77717A] transition-colors hover:text-[#B91C35]"
                >
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-sm text-[#77717A] transition-colors hover:text-[#B91C35]"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-sm text-[#77717A] transition-colors hover:text-[#B91C35]"
                >
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="text-sm text-[#77717A] transition-colors hover:text-[#B91C35]"
                >
                  Search by Blood Group
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#242124]">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#77717A]">
              <li>
                <span className="font-medium text-[#242124]">Email:</span>{" "}
                <span>Pending official contact configuration</span>
              </li>
              <li>
                <span className="font-medium text-[#242124]">Helpline:</span>{" "}
                <span>To be published after support setup</span>
              </li>
              <li>
                <span className="font-medium text-[#242124]">Coverage:</span>{" "}
                <span>Districts &amp; Upazilas nationwide</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#F5E4E7] pt-6 text-xs text-[#77717A] sm:flex-row sm:items-center">
          <p>&copy; 2026 REDORA. All rights reserved.</p>
          <p>
            Every Drop. A New Hope. — Built to connect donors and patients safely.
          </p>
        </div>
      </div>
    </footer>
  );
}
