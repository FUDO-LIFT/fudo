import { cn } from "@/lib/utils";

export default function ProgressBar({ value, max, className, showLabel }) {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const isFilling = percentage > 80;

  return (
    <div className={cn("space-y-1.5", className)}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm text-text-primary">
            {value} / {max} SPOTS FILLED
          </span>
          {isFilling && (
            <span className="text-xs font-semibold text-warning uppercase tracking-wider">
              Filling Fast
            </span>
          )}
        </div>
      )}
      <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isFilling ? "bg-warning" : "bg-brand-red",
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
