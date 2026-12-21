"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/api-fetch";
import { NAV_LINKS } from "@/lib/homepage-data";
import {
  ChevronDownIcon,
  CloseIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  RedoraLogoMark,
} from "@/components/ui/Icons";

function NavbarAvatar({
  image,
  name,
  className = "h-8 w-8",
}: {
  image: string | null;
  name: string;
  className?: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blush text-xs font-bold text-burgundy ${className}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={`${name || "User"} avatar`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{(name || "D").charAt(0).toUpperCase()}</span>
      )}
    </span>
  );
}

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const reduceMotion = useReducedMotion();
  const menuTransition = {
    duration: reduceMotion ? 0 : 0.22,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const userMenuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen]);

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
      setUserMenuOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      clearAuthToken();
      setSigningOut(false);
    }
  };

  const user = session?.user;
  const rawUserImage = user ? (user as { image?: unknown }).image : null;
  const userAvatarUrl =
    typeof rawUserImage === "string" && rawUserImage.trim()
      ? rawUserImage
      : null;

  // The Funding page is private, so only show its link to signed-in users.
  const visibleNavLinks = user
    ? NAV_LINKS
    : NAV_LINKS.filter((item) => item.href !== "/funding");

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
          {visibleNavLinks.map((item) => {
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
            <div ref={userMenuRef} className="relative flex items-center">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                aria-label="Open user menu"
                className="flex items-center gap-2 rounded-full border border-mist bg-white py-1 pr-2.5 pl-1 text-sm font-medium text-ink transition-all duration-200 hover:border-crimson hover:shadow-[0_8px_20px_-14px_rgba(185,28,53,0.5)]"
              >
                <NavbarAvatar image={userAvatarUrl} name={user.name || "Donor"} />
                <span className="max-w-[120px] truncate">
                  {user.name || "Donor"}
                </span>
                {user.bloodGroup ? (
                  <span className="rounded-full bg-crimson px-1.5 py-0.5 font-mono text-[0.5625rem] font-bold text-white">
                    {user.bloodGroup}
                  </span>
                ) : null}
                <ChevronDownIcon
                  className={`h-4 w-4 text-muted transition-transform duration-200 ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {userMenuOpen ? (
                  <motion.div
                    key="user-menu"
                    role="menu"
                    aria-label="User menu"
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, y: -6, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6, scale: 0.97 }
                    }
                    transition={menuTransition}
                    className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-56 origin-top-right overflow-hidden rounded-2xl border border-mist bg-white p-1.5 shadow-[0_24px_48px_-24px_rgba(74,12,26,0.45)]"
                  >
                  <div className="border-b border-mist-soft px-3 pt-1.5 pb-2.5">
                    <p className="truncate text-sm font-semibold text-ink">
                      {user.name || "REDORA Member"}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>

                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors duration-200 hover:bg-blush-soft hover:text-burgundy"
                  >
                    <LayoutDashboardIcon className="h-4 w-4 text-crimson" />
                    <span>Dashboard</span>
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-crimson transition-colors duration-200 hover:bg-blush-soft disabled:opacity-50"
                  >
                    <LogOutIcon className="h-4 w-4" />
                    <span>{signingOut ? "Logging out…" : "Logout"}</span>
                  </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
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
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            key="mobile-menu"
            id="mobile-navigation-menu"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, height: 0, y: -8 }
            }
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, y: -8 }
            }
            transition={menuTransition}
            className="overflow-hidden border-t border-mist bg-ivory shadow-[0_24px_48px_-24px_rgba(74,12,26,0.35)] lg:hidden"
          >
            <div className="px-4 pt-4 pb-6">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1"
          >
            {visibleNavLinks.map((item) => {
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
                <div className="flex items-center justify-between gap-3 rounded-xl border border-mist bg-white px-4 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <NavbarAvatar
                      image={userAvatarUrl}
                      name={user.name || "Donor"}
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">
                        {user.name || "Donor"}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {user.email}
                      </span>
                    </span>
                  </span>
                  {user.bloodGroup ? (
                    <span className="shrink-0 rounded-full bg-crimson px-2 py-0.5 font-mono text-xs font-bold text-white">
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
          </motion.div>
        ) : null}
      </AnimatePresence>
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
