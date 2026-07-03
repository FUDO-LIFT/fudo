import Card from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default function MetricCard({
  label,
  value,
  icon: Icon,
  color = "text-brand-red",
  loading,
}) {
  return (
    <Card hover={false} className="p-4 md:p-6 bg-[#111] border-[#222]">
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 bg-white/5 rounded-lg">
          <Icon size={20} className="text-text-tertiary" />
        </div>
      </div>

      {loading ? (
        <div className="h-10 w-20 bg-white/5 animate-pulse rounded mb-1" />
      ) : (
        <p
          className={cn(
            "font-display text-3xl md:text-4xl leading-none",
            color,
          )}
        >
          {value}
        </p>
      )}

      <p className="text-[10px] md:text-[11px] font-mono text-text-tertiary uppercase tracking-wider mt-2">
        {label}
      </p>
    </Card>
  );
}
