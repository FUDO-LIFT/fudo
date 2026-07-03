"use client";

import { cn } from "@/lib/utils";

export default function StickyBottomCTA({ children, className }) {
  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-40",
        "bg-bg-primary/95 backdrop-blur-xl border-t border-border-subtle",
        "px-4 py-3 safe-bottom",
        className,
      )}
    >
      <div className="max-w-2xl mx-auto">{children}</div>
    </div>
  );
}
