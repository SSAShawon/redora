"use client";

import { useEffect, useRef, useState } from "react";
import { BellIcon, CheckIcon } from "@/components/ui/Icons";
import { useRedoraDemo } from "@/components/providers/RedoraDemoProvider";

export function NotificationPanel() {
  const { notifications, markAllNotificationsRead } = useRedoraDemo();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#F1D8DC] bg-white text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 hover:text-[#8F1830] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35]"
      >
        <BellIcon className="h-5 w-5" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 flex h-2.5 w-2.5 rounded-full bg-[#B91C35] ring-2 ring-white"
          />
        ) : null}
      </button>

      {open ? (
        <div
          role="region"
          aria-label="Notification panel"
          className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#F1D8DC] bg-white p-4 shadow-xl shadow-[#8F1830]/10 z-50"
        >
          <div className="flex items-center justify-between border-b border-[#F5E4E7] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#242124]">Notifications</h3>
              <p className="text-[11px] text-[#77717A]">
                {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
              </p>
            </div>

            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#B91C35] hover:bg-[#FCEAEC]"
              >
                <CheckIcon className="h-3.5 w-3.5" />
                <span>Mark read</span>
              </button>
            ) : null}
          </div>

          <ul className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
            {notifications.map((item) => (
              <li
                key={item.id}
                className={`rounded-xl border p-3 transition-colors ${
                  item.read
                    ? "border-[#F5E4E7] bg-white"
                    : "border-[#F1D8DC] bg-[#FFF8F7]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#242124]">
                    {item.title}
                  </p>
                  <span className="text-[10px] font-medium text-[#77717A]">
                    {item.timeLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#77717A]">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
