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
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? "border-b border-[#F1D8DC] bg-[#FFF8F7]/95 shadow-sm shadow-[#8F1830]/5 backdrop-blur-md"
          : "border-b border-[#F5E4E7] bg-[#FFF8F7]/90 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="group flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
        >
          <RedoraLogoMark className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-[#8F1830] leading-none">
              REDORA
            </span>
            <span className="mt-0.5 hidden text-[11px] font-medium tracking-wide text-[#77717A] sm:block">
              Every Drop. A New Hope.
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = isNavItemActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] ${
                  active
                    ? "bg-[#FCEAEC] text-[#8F1830] font-semibold"
                    : "text-[#242124]/85 hover:bg-[#FCEAEC]/60 hover:text-[#B91C35]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {isPending ? (
            <div
              aria-label="Checking authentication status"
              className="flex items-center gap-2"
            >
              <span className="h-9 w-24 animate-pulse rounded-lg bg-[#FCEAEC]" />
              <span className="h-9 w-28 animate-pulse rounded-lg bg-[#F3DCE0]" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-[#F1D8DC] bg-white px-3 py-1.5 text-xs font-medium text-[#242124]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FCEAEC] text-[11px] font-bold text-[#8F1830]">
                  {user.name ? user.name.charAt(0).toUpperCase() : "D"}
                </span>
                <span className="max-w-[120px] truncate">
                  {user.name || "Donor"}
                </span>
                {user.bloodGroup ? (
                  <span className="rounded-full bg-[#B91C35] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {user.bloodGroup}
                  </span>
                ) : null}
              </div>

              <Link
                href="/dashboard"
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] ${
                  pathname.startsWith("/dashboard")
                    ? "bg-[#8F1830] text-white"
                    : "bg-[#B91C35] text-white hover:bg-[#8F1830]"
                }`}
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-lg border border-[#E7C6CC] bg-white px-3.5 py-2 text-sm font-medium text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 hover:text-[#8F1830] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
              >
                {signingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] ${
                  pathname === "/login"
                    ? "bg-[#FCEAEC] text-[#8F1830]"
                    : "text-[#242124] hover:bg-[#FCEAEC]/70 hover:text-[#8F1830]"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#B91C35] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-all hover:bg-[#8F1830] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] focus-visible:ring-offset-2"
              >
                Join as a Donor
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center justify-center rounded-lg border border-[#F1D8DC] bg-white p-2 text-[#242124] transition-colors hover:bg-[#FCEAEC] hover:text-[#8F1830] lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-menu"
          className="border-t border-[#F1D8DC] bg-[#FFF8F7] px-4 pb-6 pt-4 shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1.5">
            {NAV_LINKS.map((item) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#FCEAEC] text-[#8F1830] font-semibold"
                      : "text-[#242124] hover:bg-[#FCEAEC]/60 hover:text-[#B91C35]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#F1D8DC] pt-4">
            {isPending ? (
              <div className="flex flex-col gap-2">
                <span className="h-10 w-full animate-pulse rounded-xl bg-[#FCEAEC]" />
                <span className="h-10 w-full animate-pulse rounded-xl bg-[#F3DCE0]" />
              </div>
            ) : user ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between rounded-xl border border-[#F1D8DC] bg-white px-4 py-2.5 text-sm">
                  <span className="font-medium text-[#242124] truncate">
                    Signed in as {user.name || "Donor"}
                  </span>
                  {user.bloodGroup ? (
                    <span className="rounded-full bg-[#B91C35] px-2 py-0.5 text-xs font-bold text-white">
                      {user.bloodGroup}
                    </span>
                  ) : null}
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8F1830]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex w-full items-center justify-center rounded-xl border border-[#E7C6CC] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:text-[#8F1830] disabled:opacity-60"
                >
                  {signingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl border border-[#E7C6CC] bg-white px-4 py-2.5 text-sm font-semibold text-[#242124] transition-colors hover:border-[#B91C35] hover:text-[#8F1830]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl bg-[#B91C35] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8F1830]"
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
    <header className="sticky top-0 z-50 w-full border-b border-[#F5E4E7] bg-[#FFF8F7]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <RedoraLogoMark className="h-9 w-9 shrink-0" />
          <span className="text-xl font-bold tracking-tight text-[#8F1830]">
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
