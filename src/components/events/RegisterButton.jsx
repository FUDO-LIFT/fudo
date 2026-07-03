"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  Loader2,
  Calendar,
  CalendarPlus,
} from "lucide-react";
import Button from "@/components/ui/Button";
import {
  registerForEvent,
  cancelRegistration,
} from "@/lib/actions/registrations";

// ——— Scroll lock utility (iOS-safe) ———
let scrollLockCount = 0;
let savedScrollY = 0;

function lockScroll() {
  scrollLockCount++;
  if (scrollLockCount === 1) {
    savedScrollY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.overflow = "hidden";
  }
}

function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.overflow = "";
    window.scrollTo(0, savedScrollY);
  }
}

// ——— ICS Calendar file generator ———
function generateICSFile(event) {
  const formatICSDate = (dateStr, timeStr) => {
    const date = new Date(dateStr);
    if (!timeStr)
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    // Parse time like "10:00 AM" or "10:00"
    const timeParts = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (timeParts) {
      let hours = parseInt(timeParts[1]);
      const minutes = parseInt(timeParts[2]);
      const period = timeParts[3]?.toUpperCase();

      if (period === "PM" && hours !== 12) hours += 12;
      if (period === "AM" && hours === 12) hours = 0;

      date.setHours(hours, minutes, 0, 0);
    }

    // Format as YYYYMMDDTHHMMSS (local time)
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const h = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${y}${m}${d}T${h}${min}00`;
  };

  const dtStart = formatICSDate(event.event_date, event.start_time);
  // Default end time: 2 hours after start if no end_time provided
  const dtEnd = event.end_time
    ? formatICSDate(event.event_date, event.end_time)
    : (() => {
        const start = new Date(event.event_date);
        const timeParts = event.start_time.match(
          /(\d{1,2}):(\d{2})\s*(AM|PM)?/i,
        );
        if (timeParts) {
          let hours = parseInt(timeParts[1]);
          const minutes = parseInt(timeParts[2]);
          const period = timeParts[3]?.toUpperCase();
          if (period === "PM" && hours !== 12) hours += 12;
          if (period === "AM" && hours === 12) hours = 0;
          start.setHours(hours + 2, minutes, 0, 0);
        }
        const y = start.getFullYear();
        const m = String(start.getMonth() + 1).padStart(2, "0");
        const d = String(start.getDate()).padStart(2, "0");
        const h = String(start.getHours()).padStart(2, "0");
        const min = String(start.getMinutes()).padStart(2, "0");
        return `${y}${m}${d}T${h}${min}00`;
      })();

  const uid = `fudo-${Date.now()}@fudolifting.club`;
  const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FUDO Lifting Club//Event//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${event.title} — FUDO Lifting Club`,
    event.location_name ? `LOCATION:${event.location_name}` : "",
    event.description
      ? `DESCRIPTION:${event.description.substring(0, 200).replace(/\n/g, "\\n")}`
      : "",
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Your FUDO session starts in 30 minutes!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");

  return ics;
}

function downloadICS(event) {
  const ics = generateICSFile(event);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fudo-${event.title.toLowerCase().replace(/\s+/g, "-")}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function RegisterButton({
  eventId,
  requiresApproval,
  registrationOpen,
  onRegistered,
  eventDetails,
}) {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [registration, setRegistration] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const user = session?.user;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function checkStatus() {
      if (status === "loading") return;
      try {
        if (user) {
          const res = await fetch(`/api/registrations?eventId=${eventId}`);
          if (res.ok) {
            const data = await res.json();
            if (isMounted && data) {
              setRegistration(data);
            }
          }
        }
      } catch (err) {
        console.error("Error checking registration status:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (status !== "loading") {
      checkStatus();
    }

    return () => {
      isMounted = false;
    };
  }, [eventId, user, status]);

  const handleRegisterClick = () => {
    setTermsAccepted(false);
    setShowConfirmModal(true);
  };

  const handleConfirmRegister = async () => {
    try {
      setActionLoading(true);
      await registerForEvent(eventId, requiresApproval);
      const newStatus = requiresApproval ? "pending" : "confirmed";
      setRegistration({ status: newStatus });
      setShowConfirmModal(false);

      // Show success overlay
      setShowSuccessOverlay(true);
      setTimeout(() => {
        setShowSuccessOverlay(false);
      }, 3500);

      onRegistered?.();
    } catch (err) {
      alert(`Registration failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel your registration? Your spot will be released.",
      )
    )
      return;
    try {
      setActionLoading(true);
      await cancelRegistration(eventId);
      setRegistration({ status: "cancelled" });
      onRegistered?.();
    } catch (err) {
      alert(`Cancellation failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ——— Loading ———
  if (loading || status === "loading") {
    return (
      <Button
        fullWidth
        disabled
        className="font-display tracking-wider text-lg h-14"
      >
        LOADING...
      </Button>
    );
  }

  // ——— Registration closed ———
  if (!registrationOpen) {
    return (
      <Button
        fullWidth
        disabled
        variant="secondary"
        className="font-display tracking-wider text-lg h-14"
      >
        REGISTRATION CLOSED
      </Button>
    );
  }

  // ——— Not logged in ———
  if (!user) {
    return (
      <Button
        fullWidth
        onClick={() =>
          router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`)
        }
        className="font-display tracking-wider text-lg h-14"
      >
        LOGIN TO REGISTER
      </Button>
    );
  }

  // ——— Already registered ———
  if (registration && registration.status !== "cancelled") {
    return (
      <>
        {mounted &&
          createPortal(
            <AnimatePresence>
              {showSuccessOverlay && (
                <SuccessOverlay
                  status={registration.status}
                  eventDetails={eventDetails}
                />
              )}
            </AnimatePresence>,
            document.body,
          )}

        <RegisteredState
          status={registration.status}
          onCancel={handleCancel}
          loading={actionLoading}
          eventDetails={eventDetails}
        />
      </>
    );
  }

  // ——— Register CTA ———
  return (
    <>
      {mounted &&
        createPortal(
          <>
            <AnimatePresence>
              {showSuccessOverlay && registration && (
                <SuccessOverlay
                  status={registration.status}
                  eventDetails={eventDetails}
                />
              )}
            </AnimatePresence>
            <AnimatePresence>
              {showConfirmModal && (
                <ConfirmationModal
                  requiresApproval={requiresApproval}
                  termsAccepted={termsAccepted}
                  onTermsChange={setTermsAccepted}
                  onConfirm={handleConfirmRegister}
                  onClose={() => setShowConfirmModal(false)}
                  loading={actionLoading}
                />
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}

      <Button
        fullWidth
        onClick={handleRegisterClick}
        loading={actionLoading}
        className="font-display tracking-wider text-lg h-14"
      >
        {requiresApproval ? "REQUEST TO JOIN" : "REGISTER NOW"}
      </Button>
    </>
  );
}

// ——— Registered State ———
function RegisteredState({ status, onCancel, loading, eventDetails }) {
  const config = {
    pending: {
      label: "APPROVAL PENDING",
      sublabel: "You'll be notified once approved",
      color: "#F59E0B",
      bg: "rgba(245, 158, 11, 0.08)",
      border: "rgba(245, 158, 11, 0.25)",
      icon: Clock,
    },
    confirmed: {
      label: "SPOT CONFIRMED",
      sublabel: "You're in — see you there!",
      color: "#22C55E",
      bg: "rgba(34, 197, 94, 0.08)",
      border: "rgba(34, 197, 94, 0.25)",
      icon: CheckCircle,
    },
    waitlisted: {
      label: "ON WAITLIST",
      sublabel: "We'll notify you if a spot opens",
      color: "#F59E0B",
      bg: "rgba(245, 158, 11, 0.08)",
      border: "rgba(245, 158, 11, 0.25)",
      icon: AlertCircle,
    },
  };

  const c = config[status] || config.confirmed;
  const Icon = c.icon;

  return (
    <div className="space-y-2">
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full rounded-xl p-4 border flex items-center gap-3"
        style={{ backgroundColor: c.bg, borderColor: c.border }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${c.color}15` }}
        >
          <Icon size={20} style={{ color: c.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="font-display tracking-wider text-sm"
            style={{ color: c.color }}
          >
            {c.label}
          </p>
          <p className="text-xs text-text-tertiary mt-0.5">{c.sublabel}</p>
        </div>
      </motion.div>

      {/* Add to Calendar + Cancel row */}
      <div className="flex items-center justify-between px-1">
        {eventDetails && (status === "confirmed" || status === "pending") ? (
          <button
            onClick={() => downloadICS(eventDetails)}
            className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-brand-red transition-colors py-2"
          >
            <CalendarPlus size={13} />
            Add to Calendar
          </button>
        ) : (
          <span />
        )}
        <button
          onClick={onCancel}
          disabled={loading}
          className="text-xs text-text-tertiary hover:text-error transition-colors py-2 disabled:opacity-50"
        >
          {loading ? "Cancelling..." : "Cancel Registration"}
        </button>
      </div>
    </div>
  );
}

// ——— Confirmation Modal ———
function ConfirmationModal({
  requiresApproval,
  termsAccepted,
  onTermsChange,
  onConfirm,
  onClose,
  loading,
}) {
  // Lock scroll when modal is open (iOS-safe)
  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-md bg-bg-secondary border border-border-subtle rounded-2xl overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
              <Calendar size={18} className="text-brand-red" />
            </div>
            <h3 className="font-display text-lg tracking-wide">
              CONFIRM REGISTRATION
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-elevated transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          {requiresApproval && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/8 border border-amber-500/20">
              <Clock size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-200/80 leading-relaxed">
                This session requires admin approval. You&apos;ll receive a
                confirmation once your spot is approved.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs text-text-tertiary uppercase tracking-wider font-semibold">
              By registering, you agree to:
            </p>
            <ul className="space-y-2.5">
              {[
                "Make choices your future self will appreciate",
                "Try to be on time — or give us a quick heads-up",
                "Be respectful to people and equipment",
                "Bring your best energy and train like you belong here",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm text-text-secondary"
                >
                  <span className="text-brand-red mt-0.5 shrink-0">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Checkbox */}
          <label className="flex items-center gap-3 cursor-pointer group py-1">
            <div className="relative">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => onTermsChange(e.target.checked)}
                className="sr-only"
              />

              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                  termsAccepted
                    ? "bg-brand-red border-brand-red"
                    : "border-border-subtle group-hover:border-text-tertiary"
                }`}
              >
                {termsAccepted && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  >
                    <Check size={12} className="text-white" strokeWidth={3} />
                  </motion.div>
                )}
              </div>
            </div>
            <span className="text-sm text-text-primary select-none">
              I&apos;m in — let&apos;s do this
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-2 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 h-12 rounded-lg border border-border-subtle text-text-secondary font-display tracking-wider text-sm hover:bg-bg-elevated transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={onConfirm}
            disabled={!termsAccepted || loading}
            className="flex-1 h-12 rounded-lg bg-brand-red text-white font-display tracking-wider text-sm hover:bg-brand-red-dark transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(255,26,26,0.3)]"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                REGISTERING...
              </>
            ) : requiresApproval ? (
              "REQUEST SPOT"
            ) : (
              "CONFIRM"
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ——— Success Overlay ———
function SuccessOverlay({ status, eventDetails }) {
  const isPending = status === "pending";

  // Lock scroll when overlay is open
  useEffect(() => {
    lockScroll();
    return () => unlockScroll();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="text-center px-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 15,
            delay: 0.15,
          }}
          className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isPending
              ? "bg-amber-500/15 border-2 border-amber-500"
              : "bg-success/15 border-2 border-success"
          }`}
        >
          {isPending ? (
            <Clock size={44} className="text-amber-400" />
          ) : (
            <CheckCircle size={44} className="text-success" />
          )}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="font-display text-3xl tracking-wide mb-3"
        >
          {isPending ? "REQUEST SUBMITTED" : "YOU'RE IN!"}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-text-secondary text-sm max-w-xs mx-auto"
        >
          {isPending
            ? "Your registration is pending approval. We'll notify you once it's confirmed."
            : "Your spot is confirmed. See you at the session — bring your A-game!"}
        </motion.p>

        {/* Add to Calendar CTA in success overlay */}
        {eventDetails && !isPending && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            onClick={() => downloadICS(eventDetails)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 border border-white/15 text-white text-sm font-medium hover:bg-white/15 transition-colors"
          >
            <CalendarPlus size={16} />
            Add to Calendar
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
}
