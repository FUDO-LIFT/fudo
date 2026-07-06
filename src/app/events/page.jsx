"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, ChevronDown, ChevronUp } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { WORKOUT_TYPES } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/utils";

import { useEvents } from "@/hooks/useEvents";
import { isThisWeek, isThisMonth } from "date-fns";

const filters = [
  { key: "all", label: "All" },
  { key: "this_week", label: "This Week" },
  { key: "this_month", label: "This Month" },
  { key: "strength", label: "Strength" },
  { key: "powerlifting", label: "Powerlifting" },
  { key: "beginner", label: "Beginner Friendly" },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function EventsPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [showPast, setShowPast] = useState(false);
  const { events: allEvents, loading, error } = useEvents();

  const events = allEvents.filter(
    (e) => e.status !== "completed" && e.status !== "cancelled",
  );
  const pastEvents = allEvents.filter((e) => e.status === "completed");

  const filteredEvents = events.filter((event) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "this_week") {
      return isThisWeek(new Date(event.event_date), { weekStartsOn: 1 });
    }
    if (activeFilter === "this_month") {
      return isThisMonth(new Date(event.event_date));
    }
    if (activeFilter === "strength") {
      return event.workout_type === "strength";
    }
    if (activeFilter === "powerlifting") {
      return event.workout_type === "powerlifting";
    }
    if (activeFilter === "beginner") {
      return event.difficulty === "beginner" || event.difficulty === "all_levels";
    }
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-xs text-text-tertiary uppercase tracking-widest">
          Warming the iron...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <p className="font-display text-2xl text-brand-red mb-2">
          SYSTEM FAULT
        </p>
        <p className="text-text-secondary mb-6">{error}</p>
        <Button onClick={() => window.location.reload()} variant="secondary">
          RETRY
        </Button>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 md:py-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl mb-2">SESSIONS</h1>
        <p className="text-text-secondary">
          Show up. Lift heavy. Leave better.
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-8">
        {filters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-[background-color,border-color,color] duration-200 ${
              activeFilter === filter.key
                ? "bg-brand-red text-white"
                : "bg-transparent border border-border-subtle text-text-secondary hover:border-text-secondary"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      {events.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-display text-2xl text-text-secondary mb-2">
            THE IRON IS QUIET... FOR NOW.
          </p>
          <p className="text-text-tertiary mb-6">
            No upcoming sessions. Join our WhatsApp group or follow us on Instagram for updates.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <a
              href="https://instagram.com/fudoliftingclub"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary">Follow on Instagram</Button>
            </a>
            <a
              href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="primary">Join WhatsApp Group</Button>
            </a>
          </div>
        </div>
      ) : (
        <>
          {filteredEvents.length === 0 ? (
            <div className="text-center py-16 bg-bg-elevated/20 rounded-2xl border border-white/5">
              <p className="font-display text-xl text-text-secondary mb-2">
                NO SESSIONS MATCHING THIS FILTER
              </p>
              <p className="text-text-tertiary mb-6 text-sm">
                Try selecting a different filter or check back later.
              </p>
              <Button onClick={() => setActiveFilter("all")} variant="secondary" size="sm">
                SHOW ALL SESSIONS
              </Button>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6"
            >
              {filteredEvents.map((event) => (
                <motion.div key={event.id} variants={cardVariants}>
                  <Link
                    href={`/events/${event.slug}`}
                    className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded-2xl group"
                  >
                    <Card className="h-full">
                      <div className="relative h-44 bg-bg-elevated flex items-center justify-center overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                        {event.banner_url ? (
                          <>
                            <Image
                              src={event.banner_url}
                              alt=""
                              fill
                              className="object-cover opacity-20 blur-md transition-opacity duration-300"
                            />
                            <Image
                              src={event.banner_url}
                              alt={event.title}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-contain z-10 opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                            />
                          </>
                        ) : (
                          <span className="font-display text-4xl text-text-tertiary/20 z-0">
                            不動
                          </span>
                        )}
                      </div>
                      <div className="p-4 space-y-3">
                        <p className="font-mono text-xs text-brand-red tracking-wider">
                          {formatDate(event.event_date, "card")} ·{" "}
                          {formatTime(event.start_time)}
                        </p>
                        <h3 className="font-display text-xl leading-tight">
                          {event.title}
                        </h3>
                        <Badge variant="outline">
                          {WORKOUT_TYPES[event.workout_type]}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-text-secondary text-sm">
                          <MapPin size={14} />
                          <span>{event.location_name}</span>
                        </div>
                        {event.max_participants && (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-text-secondary">
                              {event.registration_count ?? 0} /{" "}
                              {event.max_participants}
                            </span>
                            <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand-red rounded-full transition-[width] duration-300"
                                style={{
                                  width: `${((event.registration_count ?? 0) / event.max_participants) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                        <Button
                          fullWidth
                          size="sm"
                          className="font-display tracking-wider mt-2"
                        >
                          REGISTER
                        </Button>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="mt-12">
          <div className="gradient-divider mb-8" />
          <button
            onClick={() => setShowPast(!showPast)}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors font-medium text-sm uppercase tracking-wider mb-6"
          >
            {showPast ? "Hide" : "Show"} Past Sessions
            {showPast ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showPast && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 opacity-50">
              {pastEvents.map((event) => (
                <Card key={event.id} hover={false}>
                  <div className="relative h-44 bg-bg-elevated flex items-center justify-center overflow-hidden grayscale">
                    <span className="font-display text-4xl text-text-tertiary/20">
                      不動
                    </span>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="font-mono text-xs text-text-tertiary tracking-wider">
                      {formatDate(event.event_date, "card")}
                    </p>
                    <h3 className="font-display text-xl leading-tight">
                      {event.title}
                    </h3>
                    <Badge>COMPLETED</Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
