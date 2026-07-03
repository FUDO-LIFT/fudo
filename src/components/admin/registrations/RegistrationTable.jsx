"use client";

import { useState } from "react";
import {
  Search,
  Download,
  MoreHorizontal,
  User,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function RegistrationTable({
  registrations,
  onApprove,
  onReject,
  onCheckIn,
  onDelete,
  loading,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = registrations.filter((reg) => {
    const searchMatch =
      reg.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      reg.profiles?.instagram_handle
        ?.toLowerCase()
        .includes(search.toLowerCase()) ||
      reg.events?.title?.toLowerCase().includes(search.toLowerCase());
    const statusMatch = statusFilter === "all" || reg.status === statusFilter;
    return searchMatch && statusMatch;
  });

  const getStatusVariant = (status) => {
    switch (status) {
      case "confirmed":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
        return "error";
      case "waitlisted":
        return "purple";
      case "cancelled":
        return "default";
      default:
        return "default";
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Name",
      "Status",
      "Event",
      "Phone",
      "Instagram",
      "Registered At",
    ];
    const rows = filtered.map((r) => [
      r.profiles?.full_name,
      r.status,
      r.events?.title,
      r.profiles?.phone,
      r.profiles?.instagram_handle,
      r.registered_at,
    ]);
    const csvContent = [headers, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `registrations-${new Date().toISOString().split("T")[0]}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"
            size={16}
          />
          <input
            type="text"
            placeholder="Search members or events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-red transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-bg-secondary border border-border-subtle rounded-xl px-4 py-2 text-xs font-mono uppercase tracking-widest outline-none focus:border-brand-red appearance-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="waitlisted">Waitlisted</option>
          </select>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCSV}
            className="h-11"
          >
            <Download size={16} />
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-20 bg-bg-secondary/50 rounded-xl border border-border-subtle"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-bg-secondary rounded-2xl border border-border-subtle overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-mono text-text-tertiary uppercase tracking-widest bg-white/5">
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Check-in</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((reg) => (
                  <tr
                    key={reg.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold">
                          {reg.profiles?.full_name?.[0]}
                        </div>
                        <div>
                          <p className="font-medium">
                            {reg.profiles?.full_name}
                          </p>
                          <div className="flex flex-col gap-0.5 mt-1 text-[10px] text-text-secondary font-mono">
                            {reg.profiles?.email && (
                              <span className="text-text-primary">{reg.profiles.email}</span>
                            )}
                            <div className="flex items-center gap-1.5 text-text-tertiary">
                              <span>Insta: {reg.profiles?.instagram_handle || "N/A"}</span>
                              <span>•</span>
                              <span>Phone: {reg.profiles?.phone || "N/A"}</span>
                            </div>
                            {(reg.profiles?.emergency_contact || reg.profiles?.experience_level) && (
                              <div className="text-amber-500/80 text-[9px] mt-0.5 font-sans">
                                ICE: {reg.profiles?.emergency_contact || "N/A"} · Lvl: {reg.profiles?.experience_level || "beginner"}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs max-w-[200px] truncate">
                        {reg.events?.title}
                      </p>
                      <p className="text-[10px] text-text-tertiary font-mono">
                        {formatDate(reg.registered_at, "short")}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(reg.status)}>
                        {reg.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {reg.status === "confirmed" ? (
                        <button
                          onClick={() => onCheckIn?.(reg.id, !reg.checked_in)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border",
                            reg.checked_in
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-white/5 text-text-tertiary border-white/10 hover:border-blue-500/30 hover:text-blue-400",
                          )}
                        >
                          <CheckCircle2 size={12} />
                          {reg.checked_in ? "Checked In" : "Check In"}
                        </button>
                      ) : (
                        <span className="text-[10px] text-text-tertiary italic">
                          N/A
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {reg.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onApprove(reg.id)}
                              className="h-8 text-emerald-400 hover:bg-emerald-500/10"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onReject(reg.id)}
                              className="h-8 text-brand-red hover:bg-brand-red/10"
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {onDelete && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(reg.id)}
                            className="h-8 w-8 p-0 text-brand-red hover:bg-brand-red/15 hover:text-brand-red"
                            title="Remove Registration"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                        {!onDelete && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                          >
                            <MoreHorizontal size={16} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {filtered.map((reg) => (
              <Card key={reg.id} className="p-4 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold shrink-0">
                      {reg.profiles?.full_name?.[0]}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">
                        {reg.profiles?.full_name}
                      </h4>
                      <p className="text-[11px] text-text-secondary font-mono mt-0.5">{reg.profiles?.email}</p>
                      <p className="text-[10px] text-text-tertiary mt-0.5 flex flex-wrap gap-x-2">
                        <span>IG: {reg.profiles?.instagram_handle || "N/A"}</span>
                        <span>•</span>
                        <span>Ph: {reg.profiles?.phone || "N/A"}</span>
                      </p>
                      {(reg.profiles?.emergency_contact || reg.profiles?.experience_level) && (
                        <p className="text-amber-500/80 text-[9px] mt-1 font-mono">
                          ICE: {reg.profiles?.emergency_contact || "N/A"} | Lvl: {reg.profiles?.experience_level || "beginner"}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={getStatusVariant(reg.status)}>
                    {reg.status}
                  </Badge>
                </div>

                <div className="bg-bg-primary/50 p-3 rounded-lg border border-white/5">
                  <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest mb-1">
                    Event
                  </p>
                  <p className="text-xs font-medium">{reg.events?.title}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="text-[10px] text-text-tertiary font-mono">
                    {formatRelativeTime(reg.registered_at)}
                  </div>
                  <div className="flex items-center gap-2">
                    {onDelete && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onDelete(reg.id)}
                        className="h-8 w-8 p-0 text-brand-red border-brand-red/20 hover:bg-brand-red/10"
                        title="Remove Registration"
                      >
                        <Trash2 size={14} />
                      </Button>
                    )}
                    {reg.status === "pending" ? (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onApprove(reg.id)}
                          className="h-8 text-emerald-400 border-emerald-500/20 bg-emerald-500/5"
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onReject(reg.id)}
                          className="h-8 text-brand-red border-brand-red/20 bg-brand-red/5"
                        >
                          Reject
                        </Button>
                      </>
                    ) : reg.status === "confirmed" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onCheckIn?.(reg.id, !reg.checked_in)}
                        className={cn(
                          "h-8 text-[10px] tracking-widest uppercase font-bold px-4",
                          reg.checked_in
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-white/5 text-text-tertiary",
                        )}
                      >
                        {reg.checked_in ? "Checked In" : "Check In"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="py-20 text-center bg-bg-secondary/20 rounded-2xl border border-dashed border-border-subtle">
              <User className="mx-auto mb-3 opacity-10" size={40} />
              <p className="text-text-tertiary font-display text-lg tracking-widest uppercase">
                No registrations found
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
