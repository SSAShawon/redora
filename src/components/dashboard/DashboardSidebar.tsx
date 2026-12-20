"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { UserRole } from "@/lib/auth-helpers";
import {
  CloseIcon,
  DropletIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  LogOutIcon,
  MegaphoneIcon,
  PlusCircleIcon,
  RedoraLogoMark,
  UserIcon,
  UsersIcon,
} from "@/components/ui/Icons";

interface SidebarLink {
  href: string;
  label: string;
  icon: ReactNode;
}

function getLinksForRole(role: UserRole): SidebarLink[] {
  if (role === "admin") {
    return [
      {
        href: "/dashboard",
        label: "Admin Overview",
        icon: <LayoutDashboardIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/all-users",
        label: "All Users",
        icon: <UsersIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/all-blood-donation-request",
        label: "All Donation Requests",
        icon: <ListChecksIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/content-management",
        label: "Content Management",
        icon: <MegaphoneIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/profile",
        label: "Profile",
        icon: <UserIcon className="h-4.5 w-4.5" />,
      },
    ];
  }

  if (role === "volunteer") {
    return [
      {
        href: "/dashboard",
        label: "Volunteer Overview",
        icon: <LayoutDashboardIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/create-donation-request",
        label: "Create Request",
        icon: <PlusCircleIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/my-donation-requests",
        label: "My Donation Requests",
        icon: <ListChecksIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/all-blood-donation-request",
        label: "All Donation Requests",
        icon: <ListChecksIcon className="h-4.5 w-4.5" />,
      },
      {
        href: "/dashboard/profile",
        label: "Profile",
        icon: <UserIcon className="h-4.5 w-4.5" />,
      },
    ];
  }

  return [
    {
      href: "/dashboard",
      label: "Donor Overview",
      icon: <LayoutDashboardIcon className="h-4.5 w-4.5" />,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: <PlusCircleIcon className="h-4.5 w-4.5" />,
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: <ListChecksIcon className="h-4.5 w-4.5" />,
    },
    {
      href: "/dashboard/profile",
      label: "Profile",
      icon: <UserIcon className="h-4.5 w-4.5" />,
    },
  ];
}

interface DashboardSidebarProps {
  role: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  signingOut: boolean;
}

export function DashboardSidebar({
  role,
  mobileOpen,
  onCloseMobile,
  onLogout,
  signingOut,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const links = getLinksForRole(role);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between gap-2 px-5 pt-6 pb-2">
          <Link
            href="/"
            onClick={onCloseMobile}
            className="group flex items-center gap-2.5 rounded-lg"
          >
            <span className="transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
              <RedoraLogoMark className="h-9 w-9 shrink-0" />
            </span>
            <span>
              <span className="font-display block text-xl leading-none font-semibold tracking-tight text-burgundy">
                REDORA
              </span>
              <span className="mt-1 block font-mono text-[0.5625rem] tracking-[0.18em] text-muted uppercase">
                {role} Workspace
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-xl border border-mist-soft p-2 text-muted transition-all duration-200 hover:rotate-90 hover:border-mist hover:bg-blush hover:text-burgundy lg:hidden"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Primary navigation */}
        <nav
          aria-label="Dashboard navigation"
          className="mt-6 space-y-1 px-3.5"
        >
          {links.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
                  active
                    ? "bg-blush font-semibold text-burgundy"
                    : "font-medium text-ink-soft hover:translate-x-0.5 hover:bg-ivory hover:text-crimson"
                }`}
              >
                {/* Animated active indicator */}
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 -left-3.5 h-6 w-1 -translate-y-1/2 rounded-r-full bg-crimson transition-all duration-300 ${
                    active ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
                  }`}
                />
                <span
                  className={`transition-colors duration-200 ${
                    active
                      ? "text-crimson"
                      : "text-muted group-hover:text-crimson"
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Public platform links */}
        <div className="mt-8 border-t border-mist-soft px-3.5 pt-5">
          <p className="px-3.5 font-mono text-[0.625rem] font-semibold tracking-[0.18em] text-muted uppercase">
            Public Platform
          </p>
          <div className="mt-2.5 space-y-0.5">
            <Link
              href="/donation-requests"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-muted transition-all duration-200 hover:translate-x-0.5 hover:bg-ivory hover:text-burgundy"
            >
              <DropletIcon className="h-4 w-4" />
              <span>Public Donation Requests</span>
            </Link>
            <Link
              href="/search"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-muted transition-all duration-200 hover:translate-x-0.5 hover:bg-ivory hover:text-burgundy"
            >
              <UsersIcon className="h-4 w-4" />
              <span>Search Blood Donors</span>
            </Link>
            <Link
              href="/"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-muted transition-all duration-200 hover:translate-x-0.5 hover:bg-ivory hover:text-burgundy"
            >
              <span>← Back to Homepage</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="border-t border-mist-soft p-4">
        <button
          type="button"
          onClick={onLogout}
          disabled={signingOut}
          className="btn btn-danger btn-block justify-start"
        >
          <LogOutIcon className="h-4 w-4" />
          <span>{signingOut ? "Logging out…" : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-68 shrink-0 border-r border-mist bg-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard menu"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="animate-fade-in fixed inset-0 bg-ink/45 backdrop-blur-[3px]"
          />
          <div className="animate-slide-in-top relative z-10 h-full w-72 max-w-[85vw] border-r border-mist bg-white shadow-[var(--shadow-pop)]">
            {navContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
