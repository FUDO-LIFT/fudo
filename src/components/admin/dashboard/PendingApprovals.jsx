"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Clock } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatRelativeTime } from "@/lib/utils";

export default function PendingApprovals({
  registrations,
  onApprove,
  onReject,
}) {
  // Group by event
  const grouped = registrations.reduce((acc, reg) => {
    const eventId = reg.events.id;
    if (!acc[eventId]) {
      acc[eventId] = {
        title: reg.events.title,
        items: [],
      };
    }
    acc[eventId].items.push(reg);
    return acc;
  }, {});

  if (registrations.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="font-display text-xl tracking-wider text-amber-500 uppercase">
          Awaiting Your Review
        </h2>
        <div className="bg-amber-500 text-bg-primary font-bold text-[10px] px-1.5 py-0.5 rounded-full">
          {registrations.length}
        </div>
      </div>

      <div className="space-y-8 border-l-2 border-amber-500/20 pl-4">
        {Object.entries(grouped).map(([eventId, group]) => (
          <div key={eventId} className="space-y-4">
            <h3 className="font-mono text-[10px] text-text-tertiary uppercase tracking-[0.2em] font-bold">
              {group.title}
            </h3>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {group.items.map((reg) => (
                  <motion.div
                    key={reg.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-bg-secondary border border-border-subtle rounded-xl hover:border-amber-500/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500">
                        <span className="font-bold text-sm">
                          {reg.profiles.full_name?.charAt(0) || "?"}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-sm text-text-primary">
                          {reg.profiles.full_name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-text-tertiary mt-0.5">
                          <Clock size={10} />
                          <span>{formatRelativeTime(reg.registered_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-emerald-400 hover:bg-emerald-500/10 h-9 px-4 sm:px-3"
                        onClick={() => onApprove(reg.id)}
                      >
                        <Check size={16} className="sm:mr-2" />
                        <span className="hidden sm:inline">Approve</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-brand-red hover:bg-brand-red/10 h-9 px-4 sm:px-3"
                        onClick={() => onReject(reg.id)}
                      >
                        <X size={16} className="sm:mr-2" />
                        <span className="hidden sm:inline">Reject</span>
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <Link
          href="/admin/events"
          className="text-xs text-amber-500 hover:text-amber-400 font-mono uppercase tracking-widest"
        >
          View All Registrations →
        </Link>
      </div>
    </section>
  );
}
