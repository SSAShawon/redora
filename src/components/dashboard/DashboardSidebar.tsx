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
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <div className="flex items-center justify-between gap-2 px-2">
          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
          >
            <RedoraLogoMark className="h-9 w-9 shrink-0" />
            <div>
              <span className="block text-lg font-bold tracking-tight text-[#8F1830] leading-none">
                REDORA
              </span>
              <span className="mt-1 block text-[10px] font-medium text-[#77717A]">
                Workspace
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg border border-[#F1D8DC] p-1.5 text-[#77717A] hover:bg-[#FCEAEC] hover:text-[#8F1830] lg:hidden"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="mt-8 space-y-1.5">
          {links.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FCEAEC] font-semibold text-[#8F1830]"
                    : "text-[#242124]/85 hover:bg-[#FFF8F7] hover:text-[#B91C35]"
                }`}
              >
                <span className={active ? "text-[#B91C35]" : "text-[#77717A]"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 border-t border-[#F5E4E7] pt-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#77717A]">
            Public Platform
          </p>
          <div className="mt-2 space-y-1">
            <Link
              href="/donation-requests"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#77717A] transition-colors hover:bg-[#FFF8F7] hover:text-[#8F1830]"
            >
              <DropletIcon className="h-4 w-4" />
              <span>Public Donation Requests</span>
            </Link>
            <Link
              href="/search"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#77717A] transition-colors hover:bg-[#FFF8F7] hover:text-[#8F1830]"
            >
              <UsersIcon className="h-4 w-4" />
              <span>Search Blood Donors</span>
            </Link>
            <Link
              href="/"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#77717A] transition-colors hover:bg-[#FFF8F7] hover:text-[#8F1830]"
            >
              <span>Back to Homepage</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#F5E4E7] pt-4">
        <button
          type="button"
          onClick={onLogout}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-xl border border-[#F1D8DC] bg-[#FFF8F7] px-3.5 py-2.5 text-sm font-semibold text-[#8F1830] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC] disabled:opacity-60"
        >
          <LogOutIcon className="h-4 w-4" />
          <span>{signingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-[#F1D8DC] bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#242124]/45 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#F1D8DC] bg-white shadow-2xl">
            {navContent}
          </div>
        </div>
      ) : null}
    </>
  );
}
