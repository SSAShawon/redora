"use client";

export interface SelectOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholderOption?: string;
  disabled?: boolean;
  className?: string;
}

export function FilterDropdown({
  id,
  label,
  value,
  onChange,
  options,
  placeholderOption,
  disabled = false,
  className = "",
}: FilterDropdownProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#77717A]"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#E8D5D8] bg-white px-3.5 py-2.5 text-sm text-[#242124] outline-none transition focus:border-[#B91C35] focus:ring-2 focus:ring-[#FCEAEC] disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-[#77717A]"
      >
        {placeholderOption !== undefined ? (
          <option value="">{placeholderOption}</option>
        ) : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
