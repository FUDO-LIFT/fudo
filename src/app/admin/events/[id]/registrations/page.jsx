"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import RegistrationTable from "@/components/admin/registrations/RegistrationTable";
import {
  approveRegistration,
  rejectRegistration,
  checkInRegistration,
  deleteRegistration,
} from "@/lib/actions/registrations";
import { ChevronLeft, Calendar } from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function EventRegistrationsPage() {
  const params = useParams();
  const id = params.id;
  const [registrations, setRegistrations] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch event info
      const eventsRes = await fetch("/api/events");
      if (eventsRes.ok) {
        const allEvents = await eventsRes.json();
        setEvent(allEvents.find((e) => e.id === id) || null);
      }

      // Fetch registrations for this event
      const regsRes = await fetch(`/api/admin/registrations?eventId=${id}`);
      if (regsRes.ok) {
        const data = await regsRes.json();
        setRegistrations(data || []);
      }
    } catch (err) {
      console.error("Error fetching event registrations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchData();
      // Polling instead of Supabase Realtime
      const interval = setInterval(fetchData, 10000);
      return () => clearInterval(interval);
    }
  }, [id]);

  const handleApprove = async (regId) => {
    const res = await approveRegistration(regId);
    if (res?.error) alert(`Approve failed: ${JSON.stringify(res.error)}`);
    else fetchData();
  };

  const handleReject = async (regId) => {
    if (confirm("Reject this registration?")) {
      const res = await rejectRegistration(regId);
      if (res?.error) alert(`Reject failed: ${JSON.stringify(res.error)}`);
      else fetchData();
    }
  };

  const handleCheckIn = async (regId, checkedIn) => {
    const res = await checkInRegistration(regId, checkedIn);
    if (res?.error) alert(`Check-in failed: ${JSON.stringify(res.error)}`);
    else fetchData();
  };

  const handleDelete = async (regId) => {
    if (confirm("Are you sure you want to remove this registration? This will delete the user's registration for this event entirely.")) {
      const res = await deleteRegistration(regId);
      if (res?.error) alert(`Remove failed: ${JSON.stringify(res.error)}`);
      else fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/events"
            className="flex items-center gap-2 text-xs font-mono text-text-tertiary hover:text-white transition-colors uppercase tracking-widest mb-3 w-fit"
          >
            <ChevronLeft size={16} />
            Back to Sessions
          </Link>
          <h1 className="font-display text-3xl tracking-wider uppercase">
            {event?.title || "Loading..."}
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-text-tertiary uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded">
              <Calendar size={12} />
              <span>Registrations</span>
            </div>
            <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
              {registrations.filter((r) => r.status === "confirmed").length} /{" "}
              {event?.max_participants || "∞"} CONFIRMED
            </p>
          </div>
        </div>

        <Link href={`/admin/events/${id}/checkin`}>
          <Button
            variant="brand"
            className="font-display tracking-[0.15em] h-12 px-8"
          >
            LIVE CHECK-IN
          </Button>
        </Link>
      </div>

      <RegistrationTable
        registrations={registrations}
        onApprove={handleApprove}
        onReject={handleReject}
        onCheckIn={handleCheckIn}
        onDelete={handleDelete}
        loading={loading}
      />
    </div>
  );
}
