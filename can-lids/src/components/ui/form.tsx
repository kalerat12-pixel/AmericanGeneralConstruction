import type { ComponentProps, ReactNode } from "react";

export const inputClasses =
  "block w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-subtle " +
  "shadow-[0_1px_0_rgb(14_15_17/0.02)] transition-colors hover:border-subtle " +
  "focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/8 " +
  "aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  optional,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-ink">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-subtle">Optional</span>}
      </label>
      {children}
      {hint && !error && <p id={`${htmlFor}-hint`} className="mt-1.5 text-[13px] text-muted">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-[13px] font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ invalid, describedBy, ...props }: ComponentProps<"input"> & { invalid?: boolean; describedBy?: string }) {
  return <input className={inputClasses} aria-invalid={invalid || undefined} aria-describedby={describedBy} {...props} />;
}

export function Textarea({ invalid, describedBy, ...props }: ComponentProps<"textarea"> & { invalid?: boolean; describedBy?: string }) {
  return <textarea className={`${inputClasses} min-h-28 resize-y`} aria-invalid={invalid || undefined} aria-describedby={describedBy} {...props} />;
}

export function Select({ invalid, ...props }: ComponentProps<"select"> & { invalid?: boolean }) {
  return <select className={`${inputClasses} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235b5f66%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.9rem_center] bg-no-repeat pr-9`} aria-invalid={invalid || undefined} {...props} />;
}
