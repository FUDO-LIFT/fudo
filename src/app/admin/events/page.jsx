"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Calendar, Filter } from "lucide-react";
import Button from "@/components/ui/Button";
import EventTabSwitcher from "@/components/admin/events/EventTabSwitcher";
import AdminEventCard from "@/components/admin/events/AdminEventCard";
import { archiveEvent, deleteEvent } from "@/lib/actions/events";

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("upcoming");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/events");
      if (!res.ok) throw new Error("Failed to fetch events");
      const data = await res.json();
      setEvents(data || []);
    } catch (err) {
      console.error("Error fetching admin events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [activeTab]);

  const handleArchive = async (id) => {
    if (
      confirm("Archive this event? It will be hidden from the public site.")
    ) {
      await archiveEvent(id);
      fetchEvents();
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Permanently delete this event? This cannot be undone.")) {
      await deleteEvent(id);
      fetchEvents();
    }
  };

  const filteredEvents = events.filter((event) => {
    // 1. Filter by Tab
    if (activeTab === "upcoming") {
      if (
        event.archived_at ||
        !["upcoming", "live", "draft"].includes(event.status)
      )
        return false;
    } else if (activeTab === "past") {
      if (event.archived_at || event.status !== "completed") return false;
    } else if (activeTab === "archived") {
      if (!event.archived_at) return false;
    }

    // 2. Filter by Search
    if (
      search &&
      !event.title.toLowerCase().includes(search.toLowerCase()) &&
      !event.location_name.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  const tabs = [
    {
      id: "upcoming",
      label: "Upcoming",
      count: events.filter(
        (e) =>
          !e.archived_at && ["upcoming", "live", "draft"].includes(e.status),
      ).length,
    },
    {
      id: "past",
      label: "Past",
      count: events.filter((e) => !e.archived_at && e.status === "completed")
        .length,
    },
    {
      id: "archived",
      label: "Archived",
      count: events.filter((e) => !!e.archived_at).length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-wider">EVENTS</h1>
          <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-[0.2em] mt-1">
            Manage your temple sessions
          </p>
        </div>

        <Link href="/admin/events/new">
          <Button className="font-display tracking-[0.1em] text-sm h-11 px-6">
            <Plus size={18} className="mr-2" />
            CREATE NEW
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"
            size={16}
          />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-red transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="h-11 bg-bg-secondary border-border-subtle hover:bg-white/5 md:px-4"
          >
            <Filter size={16} className="md:mr-2" />
            <span className="hidden md:inline">Filters</span>
          </Button>
        </div>
      </div>

      <EventTabSwitcher
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 bg-bg-secondary/50 rounded-2xl border border-border-subtle"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <AdminEventCard
              key={event.id}
              event={event}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          ))}

          {filteredEvents.length === 0 && (
            <div className="col-span-full py-24 text-center bg-bg-secondary/20 rounded-3xl border border-dashed border-border-subtle">
              <Calendar className="mx-auto mb-4 opacity-10" size={48} />
              <p className="font-display text-xl text-text-tertiary uppercase tracking-widest">
                No sessions found
              </p>
              <p className="text-xs text-text-tertiary mt-2">
                Try switching tabs or adjusting your search.
              </p>
              {activeTab === "upcoming" && (
                <Link href="/admin/events/new">
                  <Button variant="secondary" size="sm" className="mt-6">
                    Create your first event
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
