import { cn } from "@/lib/utils";

export default function Badge({
  children,
  variant = "default",
  className,
  pulse,
}) {
  const variants = {
    default: "bg-bg-elevated text-text-secondary border-border-subtle",
    success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    error: "bg-red-500/15 text-red-400 border-red-500/30",
    outline: "bg-transparent text-text-secondary border-border-subtle",
    brand: "bg-brand-red/15 text-brand-red border-brand-red/30",
    info: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    purple: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    archived:
      "bg-bg-elevated/50 text-text-tertiary border-border-subtle/50 italic",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider border rounded-md",
        variants[variant],
        className,
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
