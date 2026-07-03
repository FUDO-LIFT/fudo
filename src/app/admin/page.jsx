"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Clock,
  Calendar,
  CheckCircle,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import MetricCard from "@/components/admin/dashboard/MetricCard";
import PendingApprovals from "@/components/admin/dashboard/PendingApprovals";
import {
  approveRegistration,
  rejectRegistration,
} from "@/lib/actions/registrations";
import { formatDate, formatTime } from "@/lib/utils";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [pendingRegs, setPendingRegs] = useState([]);
  const [stats, setStats] = useState({
    totalMembers: 0,
    pendingApprovals: 0,
    upcomingEvents: 0,
    checkInRate: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/dashboard");
      if (!res.ok) throw new Error("Failed to fetch dashboard data");
      const data = await res.json();

      setPendingRegs(data.pendingApprovals || []);
      // Fetch upcoming events from public API
      const eventsRes = await fetch("/api/events");
      if (eventsRes.ok) {
        const allEvents = await eventsRes.json();
        const upcoming = (allEvents || [])
          .filter(
            (e) => !e.archived_at && ["upcoming", "live"].includes(e.status),
          )
          .slice(0, 3);
        setEvents(upcoming);
      }

      setStats({
        totalMembers: data.stats.totalMembers || 0,
        pendingApprovals: data.stats.pendingRegistrations || 0,
        upcomingEvents: data.stats.upcomingEvents || 0,
        checkInRate: 0, // calculated separately if needed
      });
    } catch (err) {
      console.error("Error fetching admin dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Polling instead of Supabase Realtime
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (id) => {
    try {
      await approveRegistration(id);
      setPendingRegs((prev) => prev.filter((r) => r.id !== id));
      setStats((prev) => ({
        ...prev,
        pendingApprovals: Math.max(0, prev.pendingApprovals - 1),
      }));
    } catch (e) {
      console.error("Failed to approve:", e);
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectRegistration(id);
      setPendingRegs((prev) => prev.filter((r) => r.id !== id));
      setStats((prev) => ({
        ...prev,
        pendingApprovals: Math.max(0, prev.pendingApprovals - 1),
      }));
    } catch (e) {
      console.error("Failed to reject:", e);
    }
  };

  if (loading && stats.totalMembers === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-[10px] text-text-tertiary uppercase tracking-widest text-center">
          Reading Temple Scrolls...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <MetricCard
          label="Total Members"
          value={stats.totalMembers}
          icon={Users}
        />

        <MetricCard
          label="Pending Approvals"
          value={stats.pendingApprovals}
          icon={Clock}
          color={
            stats.pendingApprovals > 0 ? "text-amber-500" : "text-text-primary"
          }
        />

        <MetricCard
          label="Upcoming Events"
          value={stats.upcomingEvents}
          icon={Calendar}
        />

        <MetricCard
          label="Check-in Rate"
          value={`${stats.checkInRate}%`}
          icon={CheckCircle}
          color="text-emerald-400"
        />
      </div>

      {/* Pending Approvals Section */}
      <PendingApprovals
        registrations={pendingRegs}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      {/* Upcoming Events Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl tracking-wider uppercase">
            Upcoming Sessions
          </h2>
          <Link
            href="/admin/events"
            className="text-xs text-text-tertiary hover:text-text-primary transition-colors flex items-center gap-2 uppercase tracking-widest"
          >
            All Events <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {events.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-bg-secondary/30 rounded-2xl border border-dashed border-border-subtle">
              <Calendar className="mx-auto mb-3 opacity-20" size={32} />
              <p className="text-text-tertiary text-sm">
                No upcoming events scheduled.
              </p>
            </div>
          ) : (
            events.map((event) => {
              const fillRate = event.max_participants
                ? Math.round(
                    ((event.registration_count || 0) / event.max_participants) *
                      100,
                  )
                : 0;
              return (
                <Link
                  key={event.id}
                  href={`/admin/events/${event.id}/registrations`}
                >
                  <Card className="p-4 space-y-4 hover:border-brand-red/30 transition-all group">
                    <div>
                      <h3 className="font-display text-lg leading-tight group-hover:text-brand-red transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-xs text-text-tertiary mt-1 font-mono uppercase tracking-tighter">
                        {formatDate(event.event_date, "short")} ·{" "}
                        {formatTime(event.start_time)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
                        <span className="text-text-secondary">Capacity</span>
                        <span className="text-text-primary">
                          {event.registration_count || 0} /{" "}
                          {event.max_participants || "∞"}
                        </span>
                      </div>
                      {event.max_participants && (
                        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-red transition-all duration-1000"
                            style={{ width: `${Math.min(fillRate, 100)}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1.5">
                        <div
                          className={
                            event.status === "live"
                              ? "w-2 h-2 rounded-full bg-brand-red animate-pulse"
                              : ""
                          }
                        />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary italic">
                          {event.status}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-[10px]"
                      >
                        Manage
                      </Button>
                    </div>
                  </Card>
                </Link>
              );
            })
          )}
        </div>
      </section>

      {/* Quick Actions / Activity Placeholder */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-bg-secondary/20 p-6 rounded-2xl border border-border-subtle">
          <div className="flex items-center gap-2 mb-4 text-text-secondary">
            <TrendingUp size={18} />
            <h3 className="font-display tracking-widest uppercase text-sm">
              Quick Insights
            </h3>
          </div>
          <p className="text-xs text-text-tertiary leading-relaxed">
            You have {stats.pendingApprovals} pending registrations that need
            attention. The check-in rate for your last 5 sessions is{" "}
            {stats.checkInRate}%, which is
            {stats.checkInRate > 70 ? "excellent" : "steady"}.
          </p>
        </section>

        <Link href="/admin/members">
          <section className="bg-bg-secondary/20 p-6 rounded-2xl border border-border-subtle group hover:border-brand-red/30 transition-all h-full flex flex-col justify-center">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-text-secondary">
                <Users size={18} />
                <h3 className="font-display tracking-widest uppercase text-sm">
                  Member Directory
                </h3>
              </div>
              <ArrowRight
                size={18}
                className="text-text-tertiary group-hover:text-brand-red group-hover:translate-x-1 transition-all"
              />
            </div>
            <p className="text-xs text-text-tertiary mt-2">
              View and manage all {stats.totalMembers} registered members.
            </p>
          </section>
        </Link>
      </div>
    </div>
  );
}
