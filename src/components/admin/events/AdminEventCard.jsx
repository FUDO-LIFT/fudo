"use client";

import Link from "next/link";
import {
  Calendar,
  MapPin,
  MoreVertical,
  Edit2,
  Archive,
  Trash2,
  CheckCircle2,
  Copy,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatDate, formatTime } from "@/lib/utils";
import { useState } from "react";

export default function AdminEventCard({ event, onArchive, onDelete }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const statusColors = {
    draft: "default",
    upcoming: "info",
    live: "brand",
    completed: "success",
    cancelled: "error",
  };

  return (
    <Card className="p-0 overflow-hidden relative group/card border-border-subtle/50">
      {/* Banner/Status Header */}
      <div className="relative h-32 bg-bg-elevated overflow-hidden">
        {event.banner_url ? (
          <>
            <img
              src={event.banner_url}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-110"
            />
            <img
              src={event.banner_url}
              alt={event.title}
              className="absolute inset-0 w-full h-full object-contain grayscale opacity-60 group-hover/card:opacity-90 transition-opacity"
            />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-10">
            <span className="font-display text-4xl">FUDO</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />

        <div className="absolute top-3 right-3 flex items-center gap-2">
          <Badge
            variant={statusColors[event.status]}
            pulse={event.status === "live"}
          >
            {event.status}
          </Badge>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 bg-bg-primary/80 backdrop-blur-md border border-white/10 rounded-lg text-text-tertiary hover:text-white transition-colors"
            >
              <MoreVertical size={16} />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-48 bg-bg-elevated border border-border-subtle rounded-xl shadow-2xl z-50 py-1 overflow-hidden">
                  <Link
                    href={`/admin/events/${event.id}/edit`}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-text-secondary hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <Edit2 size={14} /> Edit Event
                  </Link>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setShowDeleteModal(true);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-brand-red hover:bg-brand-red/10 transition-colors"
                  >
                    <Trash2 size={14} /> Delete Event
                  </button>
                  <div className="h-px bg-white/5 my-1" />
                  {event.archived_at ? (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onArchive?.(event.id);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                    >
                      <Archive size={14} /> Unarchive
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onArchive?.(event.id);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-text-tertiary hover:bg-white/5 hover:text-white transition-colors"
                    >
                      <Archive size={14} /> Archive
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 pt-0 -mt-6 relative z-10">
        <h3 className="font-display text-xl leading-tight uppercase mb-1 truncate">
          {event.title}
        </h3>
        <div className="flex flex-col gap-1.5 mb-4">
          <div className="flex items-center gap-2 text-[10px] font-mono text-text-secondary uppercase">
            <Calendar size={12} className="text-brand-red" />
            <span>
              {formatDate(event.event_date, "short")} ·{" "}
              {formatTime(event.start_time)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary uppercase truncate">
            <MapPin size={12} className="text-brand-red" />
            <span>{event.location_name}</span>
          </div>
        </div>

        {/* Reg Stats Grid */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/5 mb-4">
          <div className="text-center">
            <p className="font-display text-lg text-amber-500 leading-none">
              ?
            </p>
            <p className="text-[8px] font-mono text-text-tertiary uppercase tracking-wider mt-1">
              Pending
            </p>
          </div>
          <div className="text-center border-x border-white/5">
            <p className="font-display text-lg text-emerald-400 leading-none">
              {event.registration_count || 0}
            </p>
            <p className="text-[8px] font-mono text-text-tertiary uppercase tracking-wider mt-1">
              Confirmed
            </p>
          </div>
          <div className="text-center">
            <p className="font-display text-lg text-text-secondary leading-none">
              {event.max_participants || "∞"}
            </p>
            <p className="text-[8px] font-mono text-text-tertiary uppercase tracking-wider mt-1">
              Max
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/events/${event.id}/registrations`}
            className="flex-1"
          >
            <Button
              fullWidth
              size="sm"
              variant="brand"
              className="h-9 text-[10px] tracking-[0.2em] font-display"
            >
              MANAGE
            </Button>
          </Link>
          <Link href={`/admin/events/${event.id}/checkin`}>
            <Button
              size="sm"
              variant="secondary"
              className="h-9 w-9 p-0 bg-white/5 hover:bg-blue-500/20 hover:text-blue-400 border-white/5"
            >
              <CheckCircle2 size={16} />
            </Button>
          </Link>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-bg-elevated border border-border-subtle rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="space-y-2">
              <h4 className="font-display text-lg tracking-wider text-white uppercase">
                Delete Session?
              </h4>
              <p className="text-xs text-text-tertiary leading-relaxed">
                Are you sure you want to permanently delete <span className="text-white font-semibold">"{event.title}"</span>? This action is irreversible.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => setShowDeleteModal(false)}
                className="h-10 text-[10px] tracking-[0.2em] font-display"
              >
                CANCEL
              </Button>
              <Button
                variant="brand"
                size="sm"
                fullWidth
                onClick={async () => {
                  setShowDeleteModal(false);
                  await onDelete?.(event.id);
                }}
                className="h-10 text-[10px] tracking-[0.2em] font-display bg-brand-red hover:bg-brand-red/90 border-transparent"
              >
                DELETE
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
