"use client";

import { useEffect, useRef, useState } from "react";
import { BellIcon, CheckIcon, DropletIcon } from "@/components/ui/Icons";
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
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-mist bg-white text-ink transition-all duration-200 hover:-translate-y-px hover:border-crimson hover:bg-blush hover:text-burgundy"
      >
        <BellIcon className="h-5 w-5" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 flex h-2.5 w-2.5"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-crimson ring-2 ring-white" />
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="region"
          aria-label="Notification panel"
          className="animate-scale-in absolute right-0 z-50 mt-2.5 w-80 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl border border-mist bg-white p-4 shadow-[var(--shadow-pop)]"
        >
          <div className="flex items-center justify-between border-b border-mist-soft pb-3">
            <div>
              <h3 className="font-display text-sm font-semibold text-ink">
                Notifications
              </h3>
              <p className="mt-0.5 font-mono text-[0.625rem] tracking-wide text-muted">
                {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
              </p>
            </div>

            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-crimson transition-colors hover:bg-blush"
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
                className={`rounded-xl border p-3 transition-all duration-200 hover:-translate-y-px ${
                  item.read
                    ? "border-mist-soft bg-white"
                    : "border-mist bg-blush-soft/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    {!item.read ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-crimson"
                      />
                    ) : (
                      <DropletIcon className="h-3 w-3 shrink-0 text-muted" />
                    )}
                    {item.title}
                  </p>
                  <span className="font-mono text-[0.5625rem] font-medium whitespace-nowrap text-muted">
                    {item.timeLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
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
