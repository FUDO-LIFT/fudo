"use client";

import { useState, useEffect, useCallback } from "react";

export function useEvents(slug) {
  const [events, setEvents] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = useCallback(async () => {
    try {
      setError(null);

      const params = new URLSearchParams();
      if (slug) params.set("slug", slug);

      const res = await fetch(`/api/events?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch events");
      const data = await res.json();
      if (slug) {
        setEvent(data);
      } else {
        setEvents(data || []);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    fetchEvents();
  }, [fetchEvents]);

  // Expose refetch for manual re-fetching (e.g., after registration)
  const refetch = useCallback(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, event, loading, error, refetch };
}
