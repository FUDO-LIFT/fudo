"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function EventTabSwitcher({ tabs, activeTab, onChange }) {
  return (
    <div className="flex items-center gap-6 border-b border-white/5 mb-8">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative pb-4 pt-1 text-xs font-mono uppercase tracking-[0.2em] transition-colors",
              isActive
                ? "text-white"
                : "text-text-tertiary hover:text-text-secondary",
            )}
          >
            <div className="flex items-center gap-2">
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    "text-[9px] px-1.5 py-0.5 rounded-full",
                    isActive
                      ? "bg-brand-red text-white"
                      : "bg-white/5 text-text-tertiary",
                  )}
                >
                  {tab.count}
                </span>
              )}
            </div>
            {isActive && (
              <motion.div
                layoutId="activeTabAdmin"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
