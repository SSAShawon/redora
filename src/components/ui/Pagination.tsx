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
      className="flex flex-col items-center justify-between gap-3 border-t border-[#F1D8DC] pt-4 sm:flex-row"
    >
      <p className="text-xs text-[#77717A]">
        Showing <span className="font-semibold text-[#242124]">{startItem}</span>
        –<span className="font-semibold text-[#242124]">{endItem}</span> of{" "}
        <span className="font-semibold text-[#242124]">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E8D5D8] bg-white px-3 text-xs font-medium text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 disabled:cursor-not-allowed disabled:opacity-45"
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
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                isCurrent
                  ? "bg-[#B91C35] text-white"
                  : "border border-[#E8D5D8] bg-white text-[#242124] hover:border-[#B91C35] hover:bg-[#FCEAEC]/50"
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
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E8D5D8] bg-white px-3 text-xs font-medium text-[#242124] transition-colors hover:border-[#B91C35] hover:bg-[#FCEAEC]/50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Next</span>
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
}
