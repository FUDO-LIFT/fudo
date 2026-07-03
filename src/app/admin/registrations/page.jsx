"use client";

import { useState, useEffect } from "react";
import RegistrationTable from "@/components/admin/registrations/RegistrationTable";
import {
  approveRegistration,
  rejectRegistration,
  checkInRegistration,
  deleteRegistration,
} from "@/lib/actions/registrations";

export default function GlobalRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/registrations");
      if (!res.ok) throw new Error("Failed to fetch registrations");
      const data = await res.json();
      setRegistrations(data || []);
    } catch (err) {
      console.error("Error fetching registrations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
    // Polling instead of Supabase Realtime
    const interval = setInterval(fetchRegistrations, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (id) => {
    const res = await approveRegistration(id);
    if (res?.error) alert(`Approve failed: ${JSON.stringify(res.error)}`);
    else fetchRegistrations();
  };

  const handleReject = async (id) => {
    if (confirm("Reject this registration?")) {
      const res = await rejectRegistration(id);
      if (res?.error) alert(`Reject failed: ${JSON.stringify(res.error)}`);
      else fetchRegistrations();
    }
  };

  const handleCheckIn = async (id, checkedIn) => {
    const res = await checkInRegistration(id, checkedIn);
    if (res?.error) alert(`Check-in failed: ${JSON.stringify(res.error)}`);
    else fetchRegistrations();
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to remove this registration? This will delete the user's registration entirely.")) {
      const res = await deleteRegistration(id);
      if (res?.error) alert(`Remove failed: ${JSON.stringify(res.error)}`);
      else fetchRegistrations();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl tracking-wider">REGISTRATIONS</h1>
        <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-[0.2em] mt-1">
          Global monitor for all sessions
        </p>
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
