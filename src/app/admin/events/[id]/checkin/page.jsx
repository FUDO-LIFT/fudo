"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Search,
  ChevronLeft,
  CheckCircle2,
  User,
  Clock,
  AlertCircle,
  RefreshCw,
  QrCode,
} from "lucide-react";
import Link from "next/link";
import { checkInRegistration } from "@/lib/actions/registrations";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function LiveCheckInPage() {
  const params = useParams();
  const id = params.id;
  const [registrations, setRegistrations] = useState([]);
  const [event, setEvent] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Scanner States
  const [showScanner, setShowScanner] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [scanSuccessMsg, setScanSuccessMsg] = useState(null);
  const [html5QrCode, setHtml5QrCode] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch event
      const eventsRes = await fetch("/api/events");
      if (eventsRes.ok) {
        const allEvents = await eventsRes.json();
        setEvent(allEvents.find((e) => e.id === id) || null);
      }

      // Fetch confirmed registrations
      const regsRes = await fetch(`/api/admin/registrations?eventId=${id}`);
      if (regsRes.ok) {
        const data = await regsRes.json();
        const confirmed = (data || []).filter((r) => r.status === "confirmed");
        setRegistrations(confirmed);
      }
    } catch (err) {
      console.error("Error fetching check-in data:", err);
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

  const handleCheckIn = async (regId, checkedIn) => {
    try {
      // Optimistic update
      setRegistrations((prev) =>
        prev.map((r) => (r.id === regId ? { ...r, checked_in: checkedIn } : r)),
      );
      await checkInRegistration(regId, checkedIn);
    } catch (e) {
      console.error("Check-in failed:", e);
      fetchData(); // Revert on fail
    }
  };

  // QR Scanning logic
  const startScanner = async () => {
    setShowScanner(true);
    setScanError(null);
    setScanSuccessMsg(null);

    // Wait for the DOM element #reader to render
    setTimeout(async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        const qrScanner = new Html5Qrcode("reader");
        setHtml5QrCode(qrScanner);

        await qrScanner.start(
          { facingMode: "environment" },
          {
            fps: 15,
          },
          async (decodedText) => {
            // Stop scanning immediately to prevent multiple rapid scans
            try {
              await qrScanner.stop();
            } catch (e) {
              console.error("Failed to stop scanner on read:", e);
            }
            await handleQRCheckIn(decodedText);
          },
          (errorMessage) => {
            // Ignore non-matching frame scans
          }
        );
      } catch (err) {
        console.error("Failed to start scanner:", err);
        setScanError("Camera access or reader initialization failed.");
      }
    }, 200);
  };

  const closeScanner = async (qrScannerInstance = html5QrCode) => {
    const scanner = qrScannerInstance || html5QrCode;
    if (scanner && scanner.isScanning) {
      try {
        await scanner.stop();
      } catch (e) {
        console.error("Failed to stop scanner:", e);
      }
    }
    setHtml5QrCode(null);
    setShowScanner(false);
    setScanError(null);
    setScanSuccessMsg(null);
  };

  const handleQRCheckIn = async (token) => {
    try {
      setScanError(null);
      const res = await fetch("/api/admin/checkin-qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: id, qrToken: token }),
      });

      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || "Check-in failed");
        // Restart scanning after 3 seconds so the admin can try again
        setTimeout(() => {
          startScanner();
        }, 3000);
        return;
      }

      setScanSuccessMsg(data.fullName);
      fetchData(); // Refresh list

      // Auto close after successful check-in
      setTimeout(() => {
        closeScanner();
      }, 2000);
    } catch (err) {
      console.error(err);
      setScanError("Network/Server connection failed.");
      setTimeout(() => {
        startScanner();
      }, 3000);
    }
  };

  const filtered = registrations.filter(
    (r) =>
      r.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.profiles?.instagram_handle
        ?.toLowerCase()
        .includes(search.toLowerCase()),
  );

  const checkedInCount = registrations.filter((r) => r.checked_in).length;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="bg-bg-primary pt-2 pb-4 sticky top-14 z-30">
        <Link
          href={`/admin/events/${id}/registrations`}
          className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary hover:text-white transition-colors uppercase tracking-[0.2em] mb-4"
        >
          <ChevronLeft size={14} /> Back to Session
        </Link>
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-2xl tracking-tight uppercase leading-none">
              {event?.title || "Live Check-in"}
            </h1>
            <p className="text-[10px] font-mono text-brand-red font-bold uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
              Live Check-in Session
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-3xl leading-none text-emerald-400">
              {checkedInCount}
              <span className="text-text-tertiary text-lg">
                {" "}
                / {registrations.length}
              </span>
            </p>
            <p className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest mt-1">
              Present / Total
            </p>
          </div>
        </div>
      </div>

      {/* Action Bar (Search + QR Code Scan) */}
      <div className="sticky top-[148px] z-30 bg-bg-primary pb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"
            size={18}
          />
          <input
            type="text"
            placeholder="Search attendee name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-secondary border border-border-subtle hover:border-white/20 focus:border-emerald-500 rounded-2xl py-4 pl-12 pr-4 text-sm outline-none transition-all shadow-xl"
          />
        </div>
        <Button 
          onClick={startScanner}
          className="bg-brand-red hover:bg-brand-red/90 text-white font-display tracking-widest text-xs px-6 py-4 rounded-2xl flex items-center justify-center gap-2.5 shadow-xl transition-all active:scale-[0.98] h-[54px]"
        >
          <QrCode size={18} />
          SCAN QR PASS
        </Button>
      </div>

      {loading && registrations.length === 0 ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-24 bg-bg-secondary/50 rounded-2xl border border-border-subtle animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((reg) => (
            <div
              key={reg.id}
              onClick={() => handleCheckIn(reg.id, !reg.checked_in)}
              className={cn(
                "group relative overflow-hidden rounded-2xl border-2 transition-all p-4 cursor-pointer active:scale-[0.98]",
                reg.checked_in
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-bg-secondary border-border-subtle hover:border-white/20",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-inner",
                      reg.checked_in
                        ? "bg-emerald-500 text-bg-primary"
                        : "bg-white/5 text-text-tertiary",
                    )}
                  >
                    {reg.checked_in ? (
                      <CheckCircle2 size={24} />
                    ) : (
                      <User size={24} />
                    )}
                  </div>
                  <div>
                    <h3
                      className={cn(
                        "font-display text-lg tracking-wide uppercase transition-colors",
                        reg.checked_in
                          ? "text-emerald-400"
                          : "text-text-primary",
                      )}
                    >
                      {reg.profiles?.full_name}
                    </h3>
                    <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
                      @{reg.profiles?.instagram_handle || "no_handle"}
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                    reg.checked_in
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-white/5 text-text-tertiary",
                  )}
                >
                  <RefreshCw
                    size={20}
                    className={cn(
                      "transition-transform duration-500",
                      reg.checked_in && "rotate-180",
                    )}
                  />
                </div>
              </div>

              {reg.checked_in && (
                <div className="mt-3 pt-3 border-t border-emerald-500/20 flex items-center gap-2 text-[8px] font-mono text-emerald-500/80 uppercase tracking-widest">
                  <Clock size={10} />
                  Checked in at{" "}
                  {new Date(reg.checked_in_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-20 text-center bg-bg-secondary/10 rounded-3xl border border-dashed border-border-subtle">
              <AlertCircle className="mx-auto mb-3 opacity-20" size={40} />
              <p className="text-text-tertiary font-display text-lg uppercase tracking-widest">
                No matching attendees
              </p>
            </div>
          )}
        </div>
      )}

      {/* QR Scanner Modal Overlay */}
      {showScanner && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
          <div className="bg-bg-secondary border border-border-subtle rounded-3xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl">
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base uppercase tracking-wider">Scan Attendee QR</h3>
                <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest mt-0.5">Point camera at check-in pass</p>
              </div>
              <button 
                onClick={() => closeScanner()}
                className="text-text-tertiary hover:text-white transition-colors text-[9px] font-mono uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10"
              >
                Cancel
              </button>
            </div>

            <div className="relative p-6 bg-black/40 flex items-center justify-center min-h-[280px]">
              {/* The scanner viewport element */}
              <div id="reader" className="w-[240px] h-[240px] rounded-2xl overflow-hidden border border-white/10 bg-black" />

              {scanError && (
                <div className="absolute bottom-10 left-6 right-6 bg-brand-red text-white p-3 rounded-xl text-[10px] font-mono uppercase tracking-wider text-center flex items-center gap-2 justify-center shadow-lg border border-red-500/20">
                  <AlertCircle size={14} />
                  {scanError}
                </div>
              )}

              {scanSuccessMsg && (
                <div className="absolute inset-0 bg-emerald-500 text-bg-primary flex flex-col items-center justify-center p-6 text-center animate-fade-in z-10">
                  <CheckCircle2 size={48} className="mb-3" />
                  <h4 className="font-display text-base uppercase tracking-wider mb-1">Check-in Complete</h4>
                  <p className="font-display text-xl tracking-wide uppercase leading-tight">{scanSuccessMsg}</p>
                  <p className="text-[9px] font-mono uppercase tracking-widest mt-2 opacity-80">Attendee verified</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/5 bg-bg-secondary flex items-center justify-center">
              <div className="flex items-center gap-2 text-[9px] font-mono text-text-tertiary uppercase tracking-widest">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-red animate-pulse" />
                <span>Scanner Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button for Done */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <Link href={`/admin/events/${id}/registrations`}>
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-bg-primary font-display tracking-widest shadow-[0_8px_30px_rgb(16,185,129,0.3)] h-12 px-8 rounded-full">
            SESSION COMPLETE
          </Button>
        </Link>
      </div>
    </div>
  );
}
