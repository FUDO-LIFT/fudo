"use client";

import { cn } from "@/lib/utils";

export default function Toggle({
  checked,
  onChange,
  label,
  disabled,
  className,
}) {
  return (
    <label
      className={cn(
        "flex items-center gap-3 cursor-pointer",
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
          checked
            ? "bg-brand-red"
            : "bg-bg-elevated border border-border-subtle",
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200",
            checked ? "translate-x-5.5" : "translate-x-0.5",
            "mt-0.5",
          )}
        />
      </button>
      {label && <span className="text-sm text-text-primary">{label}</span>}
    </label>
  );
}
