"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import EventForm from "@/components/admin/events/EventForm";
import { updateEvent, deleteEvent } from "@/lib/actions/events";

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchEvent() {
      try {
        setLoading(true);
        const res = await fetch("/api/events");
        if (!res.ok) throw new Error("Failed to fetch events");
        const events = await res.json();
        const found = events.find((e) => e.id === id);
        setEvent(found || null);
      } catch (err) {
        console.error("Error fetching event:", err);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchEvent();
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      await updateEvent(id, data);
      router.push("/admin/events");
    } catch (err) {
      console.error("Failed to update event:", err);
      alert("Failed to update event.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to permanently delete this event? This action cannot be undone.")) {
      try {
        setSubmitting(true);
        await deleteEvent(id);
        router.push("/admin/events");
      } catch (err) {
        console.error("Failed to delete event:", err);
        alert("Failed to delete event.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 text-brand-red animate-spin" />
        <p className="font-mono text-[10px] text-text-tertiary uppercase tracking-widest">
          Loading Temple Session...
        </p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="py-20 text-center">
        <p className="text-text-tertiary">Event not found.</p>
        <Link
          href="/admin/events"
          className="text-brand-red text-sm mt-4 block"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link
          href="/admin/events"
          className="flex items-center gap-2 text-xs font-mono text-text-tertiary hover:text-white transition-colors uppercase tracking-widest mb-4 w-fit"
        >
          <ChevronLeft size={16} />
          Back to Sessions
        </Link>
        <h1 className="font-display text-4xl tracking-tight uppercase">
          Edit: {event.title}
        </h1>
      </div>

      <EventForm
        initialData={event}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
        loading={submitting}
      />
    </div>
  );
}
