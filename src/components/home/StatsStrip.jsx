"use client";

import { useCountUp } from "@/hooks/useCountUp";

function StatItem({ value, label, suffix = "" }) {
  const { count, ref } = useCountUp(value);

  return (
    <div className="flex flex-col items-center justify-center p-6 md:p-8 group relative">
      <div className="absolute inset-0 bg-brand-red/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-2xl rounded-full" />
      <span
        ref={ref}
        className="inline-block font-display text-6xl md:text-7xl lg:text-8xl text-brand-red drop-shadow-[0_0_15px_rgba(255,26,26,0.4)] transition-all duration-500 group-hover:scale-110 group-hover:drop-shadow-[0_0_35px_rgba(255,26,26,0.9)] relative z-10"
      >
        {count}
        {suffix}
      </span>
      <p className="text-text-tertiary text-xs md:text-sm mt-6 uppercase tracking-[0.4em] font-mono group-hover:text-white transition-colors duration-500 relative z-10">
        {label}
      </p>
    </div>
  );
}

export default function StatsStrip() {
  return (
    <section className="w-full relative py-8 md:py-16 my-4 md:my-8 overflow-hidden border-y border-border-subtle/30 bg-bg-primary">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,26,26,0.05),transparent_60%)] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-3 gap-0 divide-x divide-white/[0.08]">
          <StatItem value={400} label="Members" suffix="+" />
          <StatItem value={20} label="Sessions" suffix="+" />
          <StatItem value={1} label="Community" />
        </div>
      </div>
    </section>
  );
}
