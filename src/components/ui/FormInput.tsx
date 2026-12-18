import type { InputHTMLAttributes } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

export function FormInput({
  id,
  label,
  error,
  helperText,
  required,
  className = "",
  readOnly,
  ...props
}: FormInputProps) {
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

      <input
        id={id}
        required={required}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-xl border px-4 py-2.5 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:ring-2 ${
          readOnly
            ? "cursor-not-allowed border-[#EFE3E5] bg-[#FFF8F7] text-[#77717A]"
            : error
            ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
            : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
        }`}
        {...props}
      />

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-[#B91C35]">
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-[#77717A]">{helperText}</p>
      ) : null}
    </div>
  );
}
