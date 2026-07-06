"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  MapPin,
  ArrowRight,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { WORKOUT_TYPES } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/utils";
import { useSession } from "next-auth/react";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const statusConfig = {
  confirmed: {
    label: "REGISTERED",
    color: "#22C55E",
    bgColor: "rgba(34, 197, 94, 0.12)",
    borderColor: "rgba(34, 197, 94, 0.3)",
    icon: "check",
  },
  pending: {
    label: "APPROVAL PENDING",
    color: "#F59E0B",
    bgColor: "rgba(245, 158, 11, 0.12)",
    borderColor: "rgba(245, 158, 11, 0.3)",
    icon: "clock",
  },
  waitlisted: {
    label: "WAITLISTED",
    color: "#F59E0B",
    bgColor: "rgba(245, 158, 11, 0.12)",
    borderColor: "rgba(245, 158, 11, 0.3)",
    icon: "alert",
  },
};

export default function UpcomingPreview({ initialEvents }) {
  const events = initialEvents;
  const { data: session } = useSession();
  const [userRegistrations, setUserRegistrations] = useState({});

  // Fetch user's registration statuses for all displayed events
  useEffect(() => {
    if (!session?.user || events.length === 0) return;

    async function fetchRegistrations() {
      try {
        const results = {};
        // Fetch registration status for each event in parallel
        await Promise.all(
          events.map(async (event) => {
            const res = await fetch(`/api/registrations?eventId=${event.id}`);
            if (res.ok) {
              const data = await res.json();
              if (data && data.status && data.status !== "cancelled") {
                results[event.id] = data.status;
              }
            }
          }),
        );
        setUserRegistrations(results);
      } catch (err) {
        console.error("Error fetching registrations:", err);
      }
    }

    fetchRegistrations();
  }, [session, events]);

  return (
    <section className="px-4 py-8 md:py-16 w-full relative overflow-hidden group">
      <div className="relative z-10 max-w-6xl mx-auto w-full text-left">
        <div className="w-full mb-12 flex justify-center">
          <h2 className="font-display text-4xl md:text-5xl text-white tracking-[0.2em] drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            UPCOMING
          </h2>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-16 md:py-20 bg-bg-secondary/30 rounded-3xl border border-dashed border-border-subtle/50 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
              <span className="text-[12rem] md:text-[16rem] font-display text-white/[0.02] leading-none">
                不動
              </span>
            </div>
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-brand-red/10 border border-brand-red/20 flex items-center justify-center">
                <Calendar className="text-brand-red" size={28} />
              </div>
              <p className="font-display text-2xl md:text-3xl text-text-primary mb-3 uppercase tracking-wider">
                NO SESSIONS YET
              </p>
              <p className="text-text-secondary text-sm md:text-base mb-8 max-w-sm mx-auto">
                New sessions drop regularly. Follow our Instagram or join the WhatsApp group to stay updated.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <a
                  href="https://instagram.com/fudoliftingclub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="secondary"
                    size="md"
                    className="font-display tracking-wider w-full sm:w-auto"
                  >
                    FOLLOW @FUDOLIFTINGCLUB
                  </Button>
                </a>
                <a
                  href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="primary"
                    size="md"
                    className="font-display tracking-wider w-full sm:w-auto"
                  >
                    JOIN WHATSAPP GROUP
                  </Button>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6"
            >
              {events.map((event) => {
                const regStatus = userRegistrations[event.id];
                const statusInfo = regStatus ? statusConfig[regStatus] : null;

                return (
                  <motion.div key={event.id} variants={cardVariants}>
                    <Link
                      href={`/events/${event.slug}`}
                      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded-2xl"
                    >
                      <Card className="h-full group/card transition-[border-color,box-shadow] duration-500 hover:border-brand-red/40 hover:shadow-[0_20px_40px_-15px_rgba(255,26,26,0.15)]">
                        <div className="relative h-44 bg-bg-elevated flex items-center justify-center overflow-hidden rounded-t-2xl">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                          {event.banner_url ? (
                            <>
                              <Image
                                src={event.banner_url}
                                alt=""
                                fill
                                className="object-cover opacity-20 blur-md transition-all duration-700"
                              />
                              <Image
                                src={event.banner_url}
                                alt={event.title}
                                fill
                                sizes="(max-width: 768px) 100vw, 33vw"
                                className="object-contain opacity-70 group-hover/card:opacity-100 group-hover/card:scale-105 transition-all duration-700 z-10"
                              />
                            </>
                          ) : (
                            <span className="font-display text-4xl text-text-tertiary/20 z-0">
                              不動
                            </span>
                          )}

                          {/* Registration status badge overlay */}
                          {statusInfo && (
                            <div className="absolute top-3 right-3 z-20">
                              <motion.div
                                initial={{ opacity: 0, scale: 0.8, y: -5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider backdrop-blur-md"
                                style={{
                                  backgroundColor: statusInfo.bgColor,
                                  border: `1px solid ${statusInfo.borderColor}`,
                                  color: statusInfo.color,
                                }}
                              >
                                {statusInfo.icon === "check" && (
                                  <CheckCircle size={11} />
                                )}
                                {statusInfo.icon === "clock" && (
                                  <Clock size={11} />
                                )}
                                {statusInfo.icon === "alert" && (
                                  <AlertCircle size={11} />
                                )}
                                {statusInfo.label}
                              </motion.div>
                            </div>
                          )}
                        </div>

                        <div className="p-4 space-y-3">
                          <p className="font-mono text-[10px] text-brand-red tracking-[0.2em] uppercase font-bold">
                            {formatDate(event.event_date, "card")} ·{" "}
                            {formatTime(event.start_time)}
                          </p>

                          <h3 className="font-display text-xl leading-tight uppercase tracking-tight group-hover/card:text-brand-red transition-colors">
                            {event.title}
                          </h3>

                          <Badge
                            variant="outline"
                            className="text-[10px] tracking-widest px-2 py-0.5 border-border-subtle/50"
                          >
                            {WORKOUT_TYPES[event.workout_type]}
                          </Badge>

                          <div className="flex items-center gap-1.5 text-text-secondary text-xs font-medium">
                            <MapPin size={12} className="text-brand-red" />
                            <span>{event.location_name}</span>
                          </div>

                          {event.max_participants && (
                            <div className="flex items-center gap-2 pt-1">
                              <span className="font-mono text-[10px] text-text-tertiary font-bold">
                                {event.registration_count ?? 0} /{" "}
                                {event.max_participants}
                              </span>
                              <div className="flex-1 h-1 bg-bg-elevated rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  whileInView={{
                                    width: `${((event.registration_count ?? 0) / event.max_participants) * 100}%`,
                                  }}
                                  className="h-full bg-brand-red rounded-full"
                                  transition={{ duration: 1, delay: 0.5 }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Dynamic CTA based on registration status */}
                          {statusInfo ? (
                            <div
                              className="w-full text-center py-2.5 rounded-lg font-display tracking-[0.2em] text-sm transition-all duration-300 border"
                              style={{
                                backgroundColor: statusInfo.bgColor,
                                borderColor: statusInfo.borderColor,
                                color: statusInfo.color,
                              }}
                            >
                              {statusInfo.icon === "check" && "✓ "}
                              {statusInfo.label}
                            </div>
                          ) : (
                            <Button
                              fullWidth
                              size="sm"
                              className="font-display tracking-[0.2em] mt-2 bg-white/5 hover:bg-brand-red border-border-subtle transition-all duration-300"
                            >
                              REGISTER
                            </Button>
                          )}
                        </div>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>

            <div className="flex justify-center mt-12">
              <Link
                href="/events"
                className="inline-flex items-center gap-3 text-white/50 hover:text-brand-red transition-all font-display text-sm uppercase tracking-[0.3em] group/link"
              >
                View All Sessions
                <div className="w-8 h-[1px] bg-white/20 group-hover/link:w-12 group-hover/link:bg-brand-red transition-all" />
                <ArrowRight
                  size={14}
                  className="group-hover/link:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
