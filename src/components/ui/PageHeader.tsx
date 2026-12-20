import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-5 border-b border-mist pb-6 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="eyebrow flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-px w-6 bg-crimson/60"
            />
            {eyebrow}
          </p>
        ) : null}
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <h1 className="display-heading text-[1.75rem] sm:text-4xl">
            {title}
          </h1>
          {badge}
        </div>
        {description ? (
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
