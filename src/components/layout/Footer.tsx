import Link from "next/link";
import { CONTACT_INFO, NAV_LINKS } from "@/lib/homepage-data";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  RedoraLogoMark,
  XSocialIcon,
} from "@/components/ui/Icons";

const SOCIAL_LINKS = [
  {
    label: "REDORA on X",
    href: "https://x.com/redora",
    icon: XSocialIcon,
  },
  {
    label: "REDORA on Facebook",
    href: "https://facebook.com/redora",
    icon: FacebookIcon,
  },
  {
    label: "REDORA on Instagram",
    href: "https://instagram.com/redora",
    icon: InstagramIcon,
  },
  {
    label: "REDORA on LinkedIn",
    href: "https://linkedin.com/company/redora",
    icon: LinkedInIcon,
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(170deg,#4A0C1A_0%,#3F0A18_55%,#330713_100%)] text-ivory">
      {/* Decorative droplet watermark */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute -right-16 -bottom-20 h-80 w-80 text-white opacity-[0.04]"
        fill="currentColor"
      >
        <path d="M100 12C100 12 40 76 40 118a60 60 0 0 0 120 0C160 76 100 12 100 12Z" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-crimson/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-lg"
            >
              <span className="transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
                <RedoraLogoMark className="h-10 w-10" />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-2xl leading-none font-semibold tracking-tight text-white">
                  REDORA
                </span>
                <span className="mt-1 font-mono text-[0.625rem] tracking-[0.18em] text-[#F0B7C2]/80 uppercase">
                  Every Drop. A New Hope.
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F3D9DE]/75">
              A community-driven blood donation platform built to help patients
              and families connect with willing donors across districts and
              upazilas — with clarity, dignity, and care.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-[#F0B7C2] uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#E8A0AE]"
              />
              Community-powered · Nationwide
            </div>

            <div className="mt-6">
              <p className="font-mono text-[0.625rem] font-semibold tracking-[0.2em] text-[#F0B7C2]/80 uppercase">
                Follow REDORA
              </p>
              <ul className="mt-3 flex items-center gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F3D9DE]/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10 hover:text-white"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[0.6875rem] font-semibold tracking-[0.2em] text-[#F0B7C2] uppercase">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline text-sm text-[#F3D9DE]/75 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get started */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[0.6875rem] font-semibold tracking-[0.2em] text-[#F0B7C2] uppercase">
              Get Started
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/register"
                  className="link-underline text-sm text-[#F3D9DE]/75 transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="link-underline text-sm text-[#F3D9DE]/75 transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="link-underline text-sm text-[#F3D9DE]/75 transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Donor Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="link-underline text-sm text-[#F3D9DE]/75 transition-all duration-200 hover:translate-x-1 hover:text-white"
                >
                  Search by Blood Group
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[0.6875rem] font-semibold tracking-[0.2em] text-[#F0B7C2] uppercase">
              Contact
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-[#F3D9DE]/75">
              <li>
                <span className="block font-mono text-[0.625rem] tracking-wider text-[#F0B7C2]/70 uppercase">
                  Email
                </span>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="link-underline mt-0.5 inline-block hover:text-white"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li>
                <span className="block font-mono text-[0.625rem] tracking-wider text-[#F0B7C2]/70 uppercase">
                  Helpline
                </span>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="link-underline mt-0.5 inline-block hover:text-white"
                >
                  {CONTACT_INFO.phone}
                </a>
                <span className="mt-1 block text-xs text-[#F3D9DE]/55">
                  {CONTACT_INFO.hours}
                </span>
              </li>
              <li>
                <span className="block font-mono text-[0.625rem] tracking-wider text-[#F0B7C2]/70 uppercase">
                  Coverage
                </span>
                <span className="mt-0.5 block">{CONTACT_INFO.coverage}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-7 text-xs text-[#F3D9DE]/55 sm:flex-row sm:items-center">
          <p className="font-mono tracking-wide">
            © 2026 REDORA. All rights reserved.
          </p>
          <p className="font-mono tracking-wide">
            Built to connect donors and patients — safely.
          </p>
        </div>
      </div>
    </footer>
  );
}
