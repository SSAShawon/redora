import type { SelectHTMLAttributes } from "react";
import type { SelectOption } from "@/components/ui/FilterDropdown";

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: SelectOption[];
  placeholderOption?: string;
  error?: string;
}

export function FormSelect({
  id,
  label,
  options,
  placeholderOption,
  error,
  required,
  className = "",
  ...props
}: FormSelectProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-[#242124]"
      >
        {label}
        {required ? (
          <span className="ml-1 text-[#B91C35]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#242124] outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-[#77717A] ${
          error
            ? "border-[#B91C35] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
            : "border-[#E8D5D8] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
        }`}
        {...props}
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

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-[#B91C35]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
