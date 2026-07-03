"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import EventForm from "@/components/admin/events/EventForm";
import { createEvent } from "@/lib/actions/events";
import { useRouter } from "next/navigation";

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      const result = await createEvent(data);
      if (result?.error) {
        const errorMsg =
          typeof result.error === "object"
            ? JSON.stringify(result.error)
            : result.error;
        alert(`Failed to create event: ${errorMsg}`);
        return;
      }
      router.push("/admin/events");
    } catch (err) {
      console.error("Failed to create event:", err);
      const errorMsg = err.message || JSON.stringify(err);
      alert(`Failed to create event: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="font-display text-4xl tracking-tight">
          CREATE NEW SESSION
        </h1>
      </div>

      <EventForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
