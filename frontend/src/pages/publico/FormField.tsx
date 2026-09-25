import { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  children: ReactNode;
}

export function FormField({ id, label, error, helperText, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-gray-500">{helperText}</p>
      ) : null}
    </div>
  );
}

export function inputClassName(hasError: boolean): string {
  return `h-11 w-full rounded-lg border px-3 text-sm text-gray-900 outline-none transition-colors focus-visible:ring-2 ${
    hasError
      ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500"
      : "border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-900"
  }`;
}
