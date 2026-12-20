import Link from "next/link";
import type { ReactNode } from "react";
import {
  HeartHandshakeIcon,
  RedoraLogoMark,
  ShieldCheckIcon,
} from "@/components/ui/Icons";

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Shared premium layout for Login & Registration:
 * brand story panel on the left, focused form column on the right.
 */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen flex-col lg:flex-row">
      {/* ── Brand panel ─────────────────────────────────────────── */}
      <section
        aria-label="About REDORA"
        className="relative overflow-hidden bg-[linear-gradient(158deg,#6B1126_0%,#4A0C1A_58%,#3F0A18_100%)] px-6 py-10 text-ivory sm:px-10 lg:flex lg:w-[46%] lg:min-h-screen lg:flex-col lg:justify-between lg:px-14 lg:py-12"
      >
        {/* Decorative droplets & glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#E8A0AE]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-crimson/30 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute right-6 top-1/2 hidden h-72 w-72 -translate-y-1/2 opacity-[0.07] lg:block"
          fill="currentColor"
        >
          <path d="M100 12C100 12 40 76 40 118a60 60 0 0 0 120 0C160 76 100 12 100 12Z" />
        </svg>

        <Link
          href="/"
          className="relative inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-[#FFF8F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4A0C1A]"
        >
          <RedoraLogoMark className="h-9 w-9" />
          <span className="font-display text-xl font-semibold tracking-tight">
            REDORA
          </span>
        </Link>

        <div className="relative mt-10 max-w-md lg:mt-0">
          <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.22em] text-[#F0B7C2] uppercase">
            {eyebrow}
          </p>
          <h2 className="font-display mt-4 text-3xl leading-[1.12] font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F3D9DE]/85 sm:text-[0.9375rem]">
            {subtitle}
          </p>

          <ul className="mt-8 hidden space-y-3 border-t border-white/12 pt-6 lg:block">
            <li className="flex items-center gap-3 text-sm text-[#F3D9DE]/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[#F7C9D2]">
                <HeartHandshakeIcon className="h-4 w-4" />
              </span>
              Every verified donor becomes someone&apos;s reason to live.
            </li>
            <li className="flex items-center gap-3 text-sm text-[#F3D9DE]/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[#F7C9D2]">
                <ShieldCheckIcon className="h-4 w-4" />
              </span>
              Your session is secured with Better Auth.
            </li>
          </ul>
        </div>

        <p className="relative mt-10 hidden font-mono text-[0.625rem] tracking-[0.18em] text-[#F3D9DE]/50 uppercase lg:block">
          Every Drop. A New Hope.
        </p>
      </section>

      {/* ── Form panel ──────────────────────────────────────────── */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-[27.5rem] animate-fade-up">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 lg:hidden"
            aria-label="Back to REDORA homepage"
          >
            <RedoraLogoMark className="h-8 w-8" />
            <span className="font-display text-lg font-semibold tracking-tight text-burgundy">
              REDORA
            </span>
          </Link>

          {children}

          <div className="mt-8 border-t border-mist pt-6 text-center text-sm text-muted">
            {footer}
          </div>
        </div>
      </section>
    </main>
  );
}
