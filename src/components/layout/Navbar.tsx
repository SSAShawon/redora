"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { NAV_LINKS } from "@/lib/homepage-data";
import {
  CloseIcon,
  MenuIcon,
  RedoraLogoMark,
} from "@/components/ui/Icons";

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    const handleHashChange = () => {
      setActiveHash(window.location.hash);
    };

    handleScroll();
    handleHashChange();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const isNavItemActive = (href: string) => {
    if (href === "/#contact") {
      return pathname === "/" && activeHash === "#contact";
    }
    if (href === "/") {
      return pathname === "/" && activeHash !== "#contact";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (href === "/#contact") {
      setActiveHash("#contact");
    } else if (href === "/") {
      setActiveHash("");
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      setMobileMenuOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      setSigningOut(false);
    }
  };

  const user = session?.user;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? "border-b border-mist/80 bg-ivory/92 shadow-[0_10px_30px_-22px_rgba(74,12,26,0.35)] backdrop-blur-md"
          : "border-b border-mist-soft bg-ivory/85 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="group flex items-center gap-2.5 rounded-lg"
        >
          <span className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-3 group-hover:scale-105">
            <RedoraLogoMark className="h-9 w-9 shrink-0" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-xl leading-none font-semibold tracking-tight text-burgundy">
              REDORA
            </span>
            <span className="mt-1 hidden font-mono text-[0.625rem] tracking-[0.14em] text-muted uppercase sm:block">
              Every Drop. A New Hope.
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isNavItemActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                aria-current={active ? "page" : undefined}
                className={`link-underline rounded-lg px-3.5 py-2 text-sm transition-colors duration-200 ${
                  active
                    ? "font-semibold text-burgundy"
                    : "text-ink-soft hover:text-crimson"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div
              aria-label="Checking authentication status"
              className="flex items-center gap-2"
            >
              <span className="skeleton h-9 w-24 rounded-lg" />
              <span className="skeleton h-9 w-28 rounded-lg" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/dashboard"
                className="group flex items-center gap-2 rounded-full border border-mist bg-white py-1.5 pr-2 pl-1.5 text-xs font-medium text-ink transition-all duration-200 hover:border-crimson hover:shadow-[0_8px_20px_-14px_rgba(185,28,53,0.5)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blush text-[0.6875rem] font-bold text-burgundy transition-colors duration-200 group-hover:bg-crimson group-hover:text-white">
                  {user.name ? user.name.charAt(0).toUpperCase() : "D"}
                </span>
                <span className="max-w-[120px] truncate">
                  {user.name || "Donor"}
                </span>
                {user.bloodGroup ? (
                  <span className="rounded-full bg-crimson px-1.5 py-0.5 font-mono text-[0.5625rem] font-bold text-white">
                    {user.bloodGroup}
                  </span>
                ) : null}
              </Link>

              <Link
                href="/dashboard"
                className={`btn btn-sm ${
                  pathname.startsWith("/dashboard")
                    ? "btn-primary"
                    : "btn-primary"
                }`}
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="btn btn-secondary btn-sm"
              >
                {signingOut ? "Logging out…" : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className={`link-underline px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                  pathname === "/login"
                    ? "text-burgundy"
                    : "text-ink hover:text-crimson"
                }`}
              >
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Join as a Donor
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          className="inline-flex items-center justify-center rounded-xl border border-mist bg-white p-2.5 text-ink transition-all duration-200 hover:border-crimson hover:bg-blush hover:text-burgundy lg:hidden"
        >
          <span className="transition-transform duration-300">
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </span>
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-menu"
          className="animate-fade-up border-t border-mist bg-ivory px-4 pt-4 pb-6 shadow-[0_24px_48px_-24px_rgba(74,12,26,0.35)] lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1"
          >
            {NAV_LINKS.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-4 py-3 text-sm transition-all duration-200 ${
                    active
                      ? "bg-blush font-semibold text-burgundy"
                      : "text-ink hover:bg-blush-soft hover:pl-5 hover:text-crimson"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-mist pt-4">
            {isPending ? (
              <div className="flex flex-col gap-2">
                <span className="skeleton h-10 w-full rounded-xl" />
                <span className="skeleton h-10 w-full rounded-xl" />
              </div>
            ) : user ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between rounded-xl border border-mist bg-white px-4 py-2.5 text-sm">
                  <span className="truncate font-medium text-ink">
                    Signed in as {user.name || "Donor"}
                  </span>
                  {user.bloodGroup ? (
                    <span className="rounded-full bg-crimson px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {user.bloodGroup}
                    </span>
                  ) : null}
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary btn-block"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="btn btn-secondary btn-block"
                >
                  {signingOut ? "Logging out…" : "Logout"}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-secondary btn-block"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary btn-block"
                >
                  Join as a Donor
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-mist-soft bg-ivory/85 backdrop-blur-sm">
      <div className="mx-auto flex h-17 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <RedoraLogoMark className="h-9 w-9 shrink-0" />
          <span className="font-display text-xl font-semibold tracking-tight text-burgundy">
            REDORA
          </span>
        </div>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarContent />
    </Suspense>
  );
}
