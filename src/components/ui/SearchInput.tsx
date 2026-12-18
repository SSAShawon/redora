"use client";

import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

interface SearchInputProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SearchInput({
  id = "search-input",
  label,
  placeholder = "Search...",
  value,
  onChange,
  className = "",
}: SearchInputProps) {
  return (
    <div className={className}>
      {label ? (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#77717A]"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77717A]" />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[#E8D5D8] bg-white py-2.5 pl-10 pr-9 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:border-[#B91C35] focus:ring-2 focus:ring-[#FCEAEC]"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#77717A] hover:bg-[#FCEAEC] hover:text-[#8F1830]"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
