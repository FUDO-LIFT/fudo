"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Dumbbell,
  BarChart3,
  Share2,
} from "lucide-react";
import { motion } from "framer-motion";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { WORKOUT_TYPES, DIFFICULTY_LEVELS } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/utils";

import { useEvents } from "@/hooks/useEvents";

import RegisterButton from "@/components/events/RegisterButton";

export default function EventDetailPage() {
  const params = useParams();
  const slug = params.slug;
  const { event, loading, error, refetch } = useEvents(slug);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-xs text-text-tertiary uppercase tracking-widest">
          Opening the temple gates...
        </p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="px-4 py-20 text-center min-h-screen flex flex-col items-center justify-center">
        <h1 className="font-display text-4xl mb-4 text-brand-red">
          SESSION NOT FOUND
        </h1>
        <p className="text-text-secondary mb-8 max-w-md mx-auto">
          This session doesn&apos;t exist or the iron has grown cold. Check our
          upcoming schedule for more.
        </p>
        <Link href="/events">
          <Button variant="secondary" className="px-8">
            Back to Sessions
          </Button>
        </Link>
      </div>
    );
  }

  const statusVariant =
    event.status === "upcoming"
      ? "success"
      : event.status === "live"
        ? "error"
        : "default";

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: event.title,
        text: event.short_description || "",
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      // toast would fire here
    }
  };

  return (
    <div className="-mt-32 pb-24">
      {/* Hero Banner */}
      <div className="relative h-64 md:h-80 bg-bg-elevated flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/30 to-transparent z-10" />
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 10, ease: "easeOut" }}
          className="absolute inset-0 w-full h-full"
        >
          {event.banner_url ? (
            <Image
              src={event.banner_url}
              alt=""
              fill
              priority
              className="object-cover z-0 opacity-15 blur-lg"
            />
          ) : (
            <span className="font-display text-5xl md:text-6xl text-text-tertiary/10 z-0 flex items-center justify-center h-full">
              不動
            </span>
          )}
        </motion.div>

        {/* Back arrow */}
        <Link
          href="/events"
          className="absolute top-28 left-4 z-20 p-2 bg-bg-primary/60 backdrop-blur-sm rounded-lg text-text-primary hover:bg-bg-primary transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>

        {/* Share button */}
        <button
          onClick={handleShare}
          className="absolute top-28 right-4 z-20 p-2 bg-bg-primary/60 backdrop-blur-sm rounded-lg text-text-primary hover:bg-bg-primary transition-colors"
        >
          <Share2 size={20} />
        </button>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="px-4 max-w-2xl mx-auto -mt-8 relative z-20"
      >
        {/* Title & Status */}
        <div className="mb-6">
          <Badge
            variant={statusVariant}
            pulse={event.status === "live"}
            className="mb-3"
          >
            {event.status.toUpperCase()}
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl leading-tight">
            {event.title}
          </h1>
        </div>

        {/* Event Poster (Full width, Legible & Responsive) */}
        {event.banner_url && (
          <div className="mb-6 rounded-2xl overflow-hidden border border-border-subtle shadow-2xl bg-bg-secondary flex justify-center">
            <img
              src={event.banner_url}
              alt={event.title}
              className="w-full h-auto object-contain max-h-[75vh]"
            />
          </div>
        )}

        {/* Info Grid */}
        <div className="space-y-4 mb-8 p-4 bg-bg-secondary rounded-xl border border-border-subtle">
          <div className="flex items-start gap-3">
            <Calendar size={18} className="text-brand-red shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-text-secondary">Date</p>
              <p className="text-text-primary font-medium">
                {formatDate(event.event_date, "long")}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={18} className="text-brand-red shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-text-secondary">Time</p>
              <p className="text-text-primary font-medium">
                {formatTime(event.start_time)}
                {event.end_time ? ` – ${formatTime(event.end_time)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-brand-red shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-text-secondary">Location</p>
              <p className="text-text-primary font-semibold">{event.location_name}</p>
              <div className="flex gap-3 mt-1 text-[10px] font-mono uppercase tracking-widest">
                {event.location_url && (
                  <a
                    href={event.location_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-secondary hover:text-brand-red transition-colors underline underline-offset-2"
                  >
                    Google Maps
                  </a>
                )}
                <a
                  href={event.apple_location_url || `https://maps.apple.com/?q=${encodeURIComponent(event.location_name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-secondary hover:text-brand-red transition-colors underline underline-offset-2"
                >
                  Apple Maps
                </a>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Dumbbell size={18} className="text-brand-red shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-text-secondary">Type</p>
              <p className="text-text-primary font-medium">
                {WORKOUT_TYPES[event.workout_type]}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <BarChart3 size={18} className="text-brand-red shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-text-secondary">Level</p>
              <p className="text-text-primary font-medium">
                {DIFFICULTY_LEVELS[event.difficulty || "all_levels"]}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <div className="mb-8">
            <h2 className="font-display text-xl mb-3">ABOUT THIS SESSION</h2>
            <div className="text-text-secondary leading-relaxed whitespace-pre-line">
              {event.description}
            </div>
          </div>
        )}

        {/* Spots */}
        {event.max_participants && (
          <div className="mb-8">
            <ProgressBar
              value={event.registration_count ?? 0}
              max={event.max_participants}
              showLabel
            />
          </div>
        )}
      </motion.div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-bg-primary/95 backdrop-blur-xl border-t border-border-subtle px-4 py-3 safe-bottom">
        <div className="max-w-2xl mx-auto">
          <RegisterButton
            eventId={event.id}
            requiresApproval={event.requires_approval ?? true}
            registrationOpen={event.registration_open ?? true}
            onRegistered={refetch}
            eventDetails={{
              title: event.title,
              event_date: event.event_date,
              start_time: event.start_time,
              end_time: event.end_time || undefined,
              location_name: event.location_name,
              description:
                event.description || event.short_description || undefined,
            }}
          />
        </div>
      </div>
    </div>
  );
}
