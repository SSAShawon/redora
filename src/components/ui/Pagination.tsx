"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-mist pt-4 sm:flex-row"
    >
      <p className="font-mono text-[0.6875rem] tracking-wide text-muted">
        Showing <span className="font-semibold text-ink">{startItem}</span>
        –<span className="font-semibold text-ink">{endItem}</span> of{" "}
        <span className="font-semibold text-ink">{totalItems}</span>
      </p>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="btn btn-secondary btn-sm"
        >
          <ChevronLeftIcon className="h-3.5 w-3.5" />
          <span>Prev</span>
        </button>

        {pages.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 font-mono text-xs font-semibold transition-all duration-200 ${
                isCurrent
                  ? "scale-105 bg-crimson text-white shadow-[0_10px_22px_-12px_rgba(185,28,53,0.6)]"
                  : "border border-[#E8D5D8] bg-white text-ink hover:-translate-y-px hover:border-crimson hover:bg-blush-soft hover:text-burgundy"
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="btn btn-secondary btn-sm"
        >
          <span>Next</span>
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
}
