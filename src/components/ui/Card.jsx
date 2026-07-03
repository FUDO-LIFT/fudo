import { cn } from "@/lib/utils";

export default function Card({ children, className, hover = true, onClick }) {
  return (
    <div
      className={cn(
        "bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5),0_1px_1px_rgba(255,255,255,0.08)_inset]",
        hover && "card-hover cursor-pointer",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
