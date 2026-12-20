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
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <span className="ml-1 text-crimson" aria-hidden="true">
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
        className="input-field"
        {...props}
      />

      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-crimson"
        >
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
