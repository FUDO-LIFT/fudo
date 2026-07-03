"use client";

import { useState, useEffect } from "react";
import {
  Search,
  User,
  Instagram,
  Phone,
  Calendar,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { getInitials, getInitialsColor, formatDate } from "@/lib/utils";
import { showToast } from "@/components/ui/Toast";

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    newThisMonth: 0,
    mostActive: "...",
  });
  const [selectedMember, setSelectedMember] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [selectedMember]);

  const handleDeleteMember = async () => {
    if (!selectedMember) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/admin/members?userId=${selectedMember.user_id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete member");

      showToast("Member deleted successfully", "success");
      setMembers((prev) => prev.filter((m) => m.id !== selectedMember.id));
      setSelectedMember(null);
    } catch (err) {
      console.error("Error deleting member:", err);
      showToast(err.message || "Error deleting member", "error");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    async function fetchMembers() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/members");
        if (!res.ok) throw new Error("Failed to fetch members");
        const data = await res.json();
        setMembers(data);

        // Stats
        const total = data.length;
        const now = new Date();
        const firstOfMonth = new Date(
          now.getFullYear(),
          now.getMonth(),
          1,
        ).toISOString();
        const newThisMonth = data.filter(
          (m) => m.created_at >= firstOfMonth,
        ).length;
        const mostActive =
          [...data].sort((a, b) => b.attendanceCount - a.attendanceCount)[0]
            ?.full_name || "...";

        setStats({ total, newThisMonth, mostActive });
      } catch (err) {
        console.error("Error fetching members:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchMembers();
  }, []);

  const filteredMembers = members.filter(
    (m) =>
      m.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.instagram_handle?.toLowerCase().includes(search.toLowerCase()) ||
      m.phone?.includes(search),
  );

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h1 className="font-display text-3xl tracking-wider">MEMBERS</h1>

        <div className="flex items-center gap-4 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <div className="bg-bg-secondary border border-border-subtle rounded-xl px-4 py-2 flex flex-col min-w-[120px]">
            <span className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
              Total
            </span>
            <span className="font-display text-xl text-brand-red">
              {stats.total}
            </span>
          </div>
          <div className="bg-bg-secondary border border-border-subtle rounded-xl px-4 py-2 flex flex-col min-w-[120px]">
            <span className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
              New
            </span>
            <span className="font-display text-xl text-emerald-400">
              {stats.newThisMonth}
            </span>
          </div>
          <div className="bg-bg-secondary border border-border-subtle rounded-xl px-4 py-2 flex flex-col min-w-[140px]">
            <span className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
              Most Active
            </span>
            <span className="font-display text-xl text-blue-400 truncate max-w-[120px]">
              {stats.mostActive}
            </span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"
          size={18}
        />
        <input
          type="text"
          placeholder="Search by name, phone, or instagram..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-bg-secondary border border-border-subtle hover:border-white/20 focus:border-brand-red outline-none rounded-xl py-4 pl-12 pr-4 text-sm transition-all shadow-sm"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-40 bg-bg-secondary/50 animate-pulse rounded-2xl border border-border-subtle"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredMembers.map((member) => (
            <Card
              key={member.id}
              onClick={() => setSelectedMember(member)}
              className="p-5 flex flex-col justify-between group cursor-pointer hover:border-brand-red/35 active:scale-[0.99] transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-display text-lg shadow-inner"
                    style={{
                      backgroundColor: getInitialsColor(
                        member.full_name || "User",
                      ),
                    }}
                  >
                    {getInitials(member.full_name || "User")}
                  </div>
                  <div>
                    <h3 className="font-medium text-text-primary group-hover:text-brand-red transition-colors">
                      {member.full_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant="outline"
                        className="text-[9px] py-0 px-1.5 h-4 border-white/10 uppercase tracking-tighter"
                      >
                        {member.experience_level}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight size={16} className="text-text-tertiary" />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/5">
                <div className="flex items-center gap-3 text-xs text-text-tertiary">
                  <Instagram size={14} className="text-brand-red/60" />
                  {member.instagram_handle ? (
                    <a
                      href={`https://instagram.com/${member.instagram_handle.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-text-primary transition-colors truncate"
                    >
                      @{member.instagram_handle.replace("@", "")}
                    </a>
                  ) : (
                    <span className="italic opacity-50">Not linked</span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-text-tertiary">
                  <Phone size={14} className="text-brand-red/60" />
                  {member.phone ? (
                    <a
                      href={`tel:${member.phone}`}
                      className="hover:text-text-primary transition-colors"
                    >
                      {member.phone}
                    </a>
                  ) : (
                    <span className="italic opacity-50">No phone</span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2 text-[10px] text-text-tertiary font-mono uppercase">
                    <Calendar size={12} />
                    <span>Joined {formatDate(member.created_at, "short")}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded">
                    <TrendingUp size={12} />
                    <span>{member.attendanceCount}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {filteredMembers.length === 0 && (
            <div className="col-span-full py-20 text-center bg-bg-secondary/20 rounded-2xl border border-dashed border-border-subtle">
              <User className="mx-auto mb-4 opacity-10" size={48} />
              <p className="text-text-tertiary uppercase tracking-widest font-display text-xl">
                No members found
              </p>
              <p className="text-text-tertiary text-xs mt-2">
                Try searching for a different name or handle.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-bg-secondary border border-border-subtle rounded-3xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-fade-in">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-display text-sm shadow-inner"
                  style={{
                    backgroundColor: getInitialsColor(selectedMember.full_name || "User"),
                  }}
                >
                  {getInitials(selectedMember.full_name || "User")}
                </div>
                <div>
                  <h3 className="font-display text-base uppercase tracking-wider">{selectedMember.full_name}</h3>
                  <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest mt-0.5">
                    Member Details
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-text-tertiary hover:text-white transition-colors text-[9px] font-mono uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10"
              >
                Close
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 font-mono text-xs text-text-secondary">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">EMAIL</span>
                <span className="text-text-primary text-right select-all">{selectedMember.email || "N/A"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">PHONE</span>
                <span className="text-text-primary text-right select-all">{selectedMember.phone || "N/A"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">INSTAGRAM</span>
                <span className="text-text-primary text-right">
                  {selectedMember.instagram_handle ? (
                    <a
                      href={`https://instagram.com/${selectedMember.instagram_handle.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-red hover:underline"
                    >
                      @{selectedMember.instagram_handle.replace("@", "")}
                    </a>
                  ) : (
                    "N/A"
                  )}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">DIFFICULTY LEVEL</span>
                <span className="text-text-primary uppercase">{selectedMember.experience_level || "beginner"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">EMERGENCY CONTACT</span>
                <span className="text-text-primary text-right select-all">{selectedMember.emergency_contact || "N/A"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-text-tertiary">JOINED DATE</span>
                <span className="text-text-primary">{formatDate(selectedMember.created_at, "long")}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-text-tertiary">TOTAL SESSIONS</span>
                <span className="text-emerald-400 font-bold">{selectedMember.attendanceCount} check-ins</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-5 border-t border-white/5 bg-black/10">
              {confirmDelete ? (
                <div className="space-y-3">
                  <p className="text-[10px] text-text-tertiary uppercase tracking-wider text-center font-mono">
                    Permanent action. Delete all data?
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleDeleteMember}
                      disabled={deleting}
                      className="flex-1 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-display tracking-widest py-3 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 font-bold"
                    >
                      {deleting ? "DELETING..." : "CONFIRM DELETE"}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                      className="flex-1 bg-white/5 hover:bg-white/10 text-white text-xs font-display tracking-widest py-3 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 font-bold"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="w-full bg-transparent hover:bg-brand-red/10 border border-brand-red/30 hover:border-brand-red text-brand-red text-xs font-display tracking-widest py-3 rounded-xl transition-all active:scale-[0.98] font-bold"
                >
                  DELETE MEMBER
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
