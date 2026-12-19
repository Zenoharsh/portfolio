// Small shared form pieces for the admin screens.
import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-ink/15 bg-surface px-3 py-2 text-[14px] text-ink placeholder:text-ink/40 transition-colors focus:border-accent focus:outline-none";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink/80">{label}</span>
      {children}
      {hint && <span className="text-[12px] text-ink/55">{hint}</span>}
    </label>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const styles = {
    primary: "bg-ink text-canvas hover:bg-ink/85",
    secondary: "border border-ink/15 text-ink hover:bg-ink/5",
    danger: "border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10",
    ghost: "text-ink/70 hover:text-ink hover:bg-ink/5",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 h-9 text-[13px] font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${styles} ${className}`}
    />
  );
}
