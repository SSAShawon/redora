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
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <span className="ml-1 text-crimson" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="input-field"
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
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-crimson"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
