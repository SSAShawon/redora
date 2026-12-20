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
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="input-field"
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
