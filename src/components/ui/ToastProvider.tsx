"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertCircleIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
} from "@/components/ui/Icons";

export type ToastType = "success" | "error" | "warning" | "info" | "loading";

export interface ToastOptions {
  /** Unique id — re-using an id replaces the existing toast instead of duplicating. */
  id?: string;
  title: string;
  message?: string;
  type?: ToastType;
  /** Milliseconds before auto-dismiss. `null` keeps the toast until dismissed. */
  duration?: number | null;
}

export interface ToastRecord extends Required<Pick<ToastOptions, "title">> {
  id: string;
  type: ToastType;
  message?: string;
  duration: number | null;
  closing: boolean;
}

interface ToastApi {
  toast: (options: ToastOptions) => string;
  success: (title: string, message?: string, options?: Partial<ToastOptions>) => string;
  error: (title: string, message?: string, options?: Partial<ToastOptions>) => string;
  warning: (title: string, message?: string, options?: Partial<ToastOptions>) => string;
  info: (title: string, message?: string, options?: Partial<ToastOptions>) => string;
  loading: (title: string, message?: string, options?: Partial<ToastOptions>) => string;
  update: (id: string, options: Partial<ToastOptions>) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DEFAULT_DURATION: Record<ToastType, number | null> = {
  success: 4500,
  info: 5000,
  warning: 6500,
  error: 7000,
  loading: null,
};

const EXIT_MS = 300;
const MAX_VISIBLE = 4;

let toastSeq = 0;
function nextToastId(): string {
  toastSeq += 1;
  return `toast-${toastSeq}`;
}

/* ------------------------------------------------------------------ */
/* Visuals                                                            */
/* ------------------------------------------------------------------ */

const TONE: Record<
  ToastType,
  {
    icon: ReactNode;
    iconClass: string;
    accent: string;
    progress: string;
  }
> = {
  success: {
    icon: <CheckIcon className="h-4 w-4" />,
    iconClass: "bg-[#E9F7F0] text-[#0F7B54]",
    accent: "#0F7B54",
    progress: "bg-[#0F7B54]",
  },
  error: {
    icon: <AlertCircleIcon className="h-4 w-4" />,
    iconClass: "bg-[#FDECEE] text-crimson",
    accent: "#B91C35",
    progress: "bg-crimson",
  },
  warning: {
    icon: <AlertCircleIcon className="h-4 w-4" />,
    iconClass: "bg-[#FDF4E3] text-[#A45C07]",
    accent: "#A45C07",
    progress: "bg-[#D98A0B]",
  },
  info: {
    icon: <InfoIcon className="h-4 w-4" />,
    iconClass: "bg-[#EAF4FB] text-[#1D6FA5]",
    accent: "#1D6FA5",
    progress: "bg-[#1D6FA5]",
  },
  loading: {
    icon: (
      <span
        aria-hidden="true"
        className="h-3.5 w-3.5 animate-spin-slow rounded-full border-2 border-mist border-t-[#B91C35]"
      />
    ),
    iconClass: "bg-[#FFF1F2] text-crimson",
    accent: "#B91C35",
    progress: "bg-crimson",
  },
};

interface ToastItemProps {
  record: ToastRecord;
  onDismiss: (id: string) => void;
  onHoverChange: (id: string, hovering: boolean) => void;
}

function ToastItem({ record, onDismiss, onHoverChange }: ToastItemProps) {
  const tone = TONE[record.type];

  return (
    <div
      role={record.type === "error" ? "alert" : "status"}
      aria-live={record.type === "error" ? "assertive" : "polite"}
      onMouseEnter={() => onHoverChange(record.id, true)}
      onMouseLeave={() => onHoverChange(record.id, false)}
      className={`pointer-events-auto relative w-full max-w-[24.5rem] overflow-hidden rounded-2xl border bg-white/95 pr-4 pl-4 py-3.5 shadow-[0_18px_44px_-18px_rgba(74,12,26,0.32)] backdrop-blur-sm ${
        record.closing ? "animate-slide-out-right" : "animate-slide-in-right"
      }`}
      style={{ borderColor: `${tone.accent}33` }}
    >
      {/* Accent rail */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: tone.accent }}
      />

      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${tone.iconClass}`}
        >
          {tone.icon}
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[0.8125rem] leading-snug font-semibold text-ink">
            {record.title}
          </p>
          {record.message ? (
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {record.message}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(record.id)}
          aria-label="Dismiss notification"
          className="-mt-0.5 -mr-1 shrink-0 rounded-lg p-1.5 text-[#99939B] transition-colors hover:bg-[#FFF1F2] hover:text-burgundy"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Auto-dismiss progress indicator */}
      {record.duration !== null && !record.closing ? (
        <span
          aria-hidden="true"
          className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${tone.progress} opacity-60`}
          style={{
            animation: `redora-progress ${record.duration}ms linear forwards`,
          }}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Provider                                                           */
/* ------------------------------------------------------------------ */

export function ToastProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<ToastRecord[]>([]);
  const [mounted, setMounted] = useState(false);

  const timersRef = useRef(new Map<string, { timer: number; remaining: number; startedAt: number }>());
  const remainingRef = useRef(new Map<string, number>());
  const closingRef = useRef(new Set<string>());
  const recordsRef = useRef<ToastRecord[]>([]);

  useEffect(() => {
    recordsRef.current = records;
  });

  useEffect(() => {
    const timers = timersRef.current;
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((entry) => window.clearTimeout(entry.timer));
      timers.clear();
    };
  }, []);

  const clearTimer = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      window.clearTimeout(entry.timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      if (closingRef.current.has(id)) return;
      const exists = recordsRef.current.some((r) => r.id === id);
      if (!exists) return;

      clearTimer(id);
      remainingRef.current.delete(id);
      closingRef.current.add(id);

      setRecords((prev) =>
        prev.map((r) => (r.id === id ? { ...r, closing: true } : r))
      );

      window.setTimeout(() => {
        closingRef.current.delete(id);
        setRecords((prev) => prev.filter((r) => r.id !== id));
      }, EXIT_MS);
    },
    [clearTimer]
  );

  const scheduleDismiss = useCallback(
    (id: string, duration: number | null) => {
      clearTimer(id);
      if (duration === null) return;
      const entry = {
        timer: window.setTimeout(() => dismiss(id), duration),
        remaining: duration,
        startedAt: Date.now(),
      };
      timersRef.current.set(id, entry);
      remainingRef.current.set(id, duration);
    },
    [clearTimer, dismiss]
  );

  const toast = useCallback(
    (options: ToastOptions) => {
      const type = options.type ?? "info";
      const id = options.id ?? nextToastId();
      const duration =
        options.duration !== undefined ? options.duration : DEFAULT_DURATION[type];

      const record: ToastRecord = {
        id,
        type,
        title: options.title,
        message: options.message,
        duration,
        closing: false,
      };

      setRecords((prev) => {
        const withoutExisting = prev.filter((r) => r.id !== id);
        const next = [...withoutExisting, record];
        // Keep the stack bounded — drop the oldest beyond the cap.
        if (next.length > MAX_VISIBLE) {
          const overflow = next.slice(0, next.length - MAX_VISIBLE);
          overflow.forEach((r) => {
            clearTimer(r.id);
            closingRef.current.add(r.id);
            window.setTimeout(() => {
              closingRef.current.delete(r.id);
              setRecords((current) => current.filter((c) => c.id !== r.id));
            }, EXIT_MS);
          });
          return next.slice(next.length - MAX_VISIBLE);
        }
        return next;
      });

      scheduleDismiss(id, duration);
      return id;
    },
    [clearTimer, scheduleDismiss]
  );

  const update = useCallback(
    (id: string, options: Partial<ToastOptions>) => {
      const current = recordsRef.current.find((r) => r.id === id);
      if (!current) {
        // Toast already gone — surface it fresh instead of losing the feedback.
        if (options.title) {
          toast({ ...options, id } as ToastOptions);
        }
        return;
      }

      const type = options.type ?? current.type;
      const duration =
        options.duration !== undefined
          ? options.duration
          : DEFAULT_DURATION[type];

      setRecords((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                type,
                title: options.title ?? r.title,
                message: options.message !== undefined ? options.message : r.message,
                duration,
                closing: false,
              }
            : r
        )
      );
      scheduleDismiss(id, duration);
    },
    [scheduleDismiss, toast]
  );

  const onHoverChange = useCallback(
    (id: string, hovering: boolean) => {
      const entry = timersRef.current.get(id);
      if (!entry) return;

      if (hovering) {
        const elapsed = Date.now() - entry.startedAt;
        const remaining = Math.max(400, entry.remaining - elapsed);
        window.clearTimeout(entry.timer);
        timersRef.current.set(id, { ...entry, remaining, startedAt: Date.now(), timer: 0 as unknown as number });
        remainingRef.current.set(id, remaining);
      } else {
        const remaining = remainingRef.current.get(id);
        if (remaining === undefined) return;
        timersRef.current.set(id, {
          timer: window.setTimeout(() => dismiss(id), remaining),
          remaining,
          startedAt: Date.now(),
        });
      }
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      toast,
      success: (title, message, options) =>
        toast({ ...options, title, message, type: "success" }),
      error: (title, message, options) =>
        toast({ ...options, title, message, type: "error" }),
      warning: (title, message, options) =>
        toast({ ...options, title, message, type: "warning" }),
      info: (title, message, options) =>
        toast({ ...options, title, message, type: "info" }),
      loading: (title, message, options) =>
        toast({ ...options, title, message, type: "loading" }),
      update,
      dismiss,
    }),
    [toast, update, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted
        ? createPortal(
            <div
              aria-label="Notifications"
              className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-center gap-2.5 sm:inset-x-auto sm:right-6 sm:top-6 sm:items-end lg:right-8"
            >
              {records.map((record) => (
                <ToastItem
                  key={record.id}
                  record={record}
                  onDismiss={dismiss}
                  onHoverChange={onHoverChange}
                />
              ))}
            </div>,
            document.body
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
