"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  badgeText?: string;
  icon: ReactNode;
  accent?: "crimson" | "burgundy" | "neutral";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Counts a numeric stat up the first time it enters the viewport.
 * Reduced motion snaps straight to the final value.
 */
function useCountUp(target: number): {
  display: string;
  ref: React.RefObject<HTMLParagraphElement | null>;
} {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const startedRef = useRef(false);
  const [display, setDisplay] = useState(() =>
    prefersReducedMotion() ? String(target) : "0"
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      // Defer past the effect body so the value only snaps on the next task
      // (react-hooks/set-state-in-effect); the initial state already shows
      // the target for the first render.
      queueMicrotask(() => setDisplay(String(target)));
      return;
    }

    const node = ref.current;
    if (!node) return;

    let raf = 0;
    const start = () => {
      startedRef.current = true;
      const duration = 950;
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        setDisplay(String(Math.round(easeOutExpo(progress) * target)));
        if (progress < 1) raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      start();
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            if (!startedRef.current) start();
          }
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  return { display, ref };
}

export function StatCard({
  label,
  value,
  helperText,
  badgeText,
  icon,
  accent = "crimson",
}: StatCardProps) {
  const isNumber = typeof value === "number" && Number.isFinite(value);
  const { display, ref } = useCountUp(isNumber ? value : 0);

  const valueColor =
    accent === "burgundy"
      ? "text-burgundy"
      : accent === "crimson"
        ? "text-crimson"
        : "text-ink";

  const iconTint =
    accent === "neutral"
      ? "bg-ivory-deep text-ink-soft"
      : "bg-blush text-crimson";

  return (
    <article className="card card-hover group p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-6 group-hover:scale-105 ${iconTint}`}
        >
          {icon}
        </span>
        {badgeText ? (
          <span className="rounded-full border border-mist bg-ivory px-2.5 py-0.5 font-mono text-[0.625rem] font-semibold tracking-wider text-muted uppercase">
            {badgeText}
          </span>
        ) : null}
      </div>

      <p
        ref={isNumber ? ref : undefined}
        className={`font-display mt-5 text-4xl font-semibold tracking-tight tabular-nums ${valueColor}`}
      >
        {isNumber ? display : String(value)}
      </p>
      <h3 className="mt-1.5 text-sm font-semibold text-ink">{label}</h3>
      {helperText ? (
        <p className="mt-1 text-xs leading-relaxed text-muted">{helperText}</p>
      ) : null}
    </article>
  );
}
