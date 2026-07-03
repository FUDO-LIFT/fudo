"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ChevronDown, MapPin, ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatDate, formatTime } from "@/lib/utils";

export default function HeroSection({ upcomingEvents = [] }) {
  // 3D Tilt Logic
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 300, mass: 0.5 };
  const mouseXSpring = useSpring(x, springConfig);
  const mouseYSpring = useSpring(y, springConfig);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section className="relative min-h-[100svh] flex flex-col items-center justify-center px-4 -mt-32 noise-overlay">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <Image
          src="/main cover/WhatsApp Image 2026-03-18 at 17.02.07.jpeg"
          alt="FUDO Club Cover"
          fill
          priority
          className="object-cover opacity-30 grayscale"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-bg-primary/80 via-transparent to-bg-primary" />
      </div>

      {/* Background subtle pattern */}
      <div className="absolute inset-0 asanoha-pattern mix-blend-overlay" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto w-full pt-20 md:pt-0">
        {/* Title - Chromatic Aberration Glitch */}
        <div className="relative group cursor-default mb-6 w-full flex justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="font-display text-5xl md:text-7xl lg:text-8xl tracking-[0.1em] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] select-none uppercase z-10"
          >
            IMMOVABLE
          </motion.h1>

          <h1 className="absolute top-0 font-display text-5xl md:text-7xl lg:text-8xl tracking-[0.1em] text-brand-red opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 max-md:opacity-[0.85] max-md:translate-x-[2px] max-md:animate-pulse transition-all duration-300 pointer-events-none select-none mix-blend-screen uppercase z-0 blur-[1px]">
            IMMOVABLE
          </h1>
          <h1
            className="absolute top-0 font-display text-5xl md:text-7xl lg:text-8xl tracking-[0.1em] text-blue-500 opacity-0 group-hover:opacity-100 group-hover:-translate-x-1.5 max-md:opacity-[0.6] max-md:-translate-x-[2px] max-md:animate-pulse transition-all duration-300 pointer-events-none select-none mix-blend-screen uppercase z-0 blur-[1px]"
            style={{ animationDuration: "3s" }}
          >
            IMMOVABLE
          </h1>
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-text-secondary text-base md:text-lg mb-10 tracking-wide"
        >
          Immovable. Unshakeable. On Fire.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto"
        >
          <Link href="/events">
            <Button
              size="lg"
              className="font-display tracking-wider text-lg w-full sm:w-auto"
            >
              VIEW SESSIONS
            </Button>
          </Link>
          <Link href="/about">
            <Button
              variant="secondary"
              size="lg"
              className="font-display tracking-wider text-lg w-full sm:w-auto"
            >
              ABOUT FUDO
            </Button>
          </Link>
        </motion.div>

        {/* Upcoming Sessions - inline in hero */}
        {upcomingEvents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="w-full mt-12 md:mt-16"
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-8 bg-white/10" />
              <p className="font-mono text-[10px] md:text-xs text-text-tertiary uppercase tracking-[0.3em]">
                Upcoming Sessions
              </p>
              <div className="h-px w-8 bg-white/10" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {upcomingEvents.slice(0, 3).map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.1, duration: 0.5 }}
                >
                  <Link
                    href={`/events/${event.slug}`}
                    className="block group/card"
                  >
                    <div className="bg-white/[0.04] backdrop-blur-md border border-white/[0.08] rounded-xl p-4 hover:border-brand-red/40 hover:bg-white/[0.07] transition-all duration-300">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <h3 className="font-display text-base md:text-lg leading-tight group-hover/card:text-brand-red transition-colors line-clamp-1">
                          {event.title}
                        </h3>
                        <ArrowRight
                          size={14}
                          className="text-text-tertiary group-hover/card:text-brand-red group-hover/card:translate-x-0.5 transition-all shrink-0 mt-1"
                        />
                      </div>

                      <p className="font-mono text-[10px] text-brand-red tracking-wider mb-2 font-bold">
                        {formatDate(event.event_date, "card")} ·{" "}
                        {formatTime(event.start_time)}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-text-secondary text-xs">
                          <MapPin size={11} className="text-brand-red" />
                          <span className="line-clamp-1">
                            {event.location_name}
                          </span>
                        </div>
                        {event.max_participants && (
                          <span className="font-mono text-[10px] text-text-tertiary">
                            {event.registration_count}/{event.max_participants}
                          </span>
                        )}
                      </div>

                      {event.max_participants && (
                        <div className="mt-2 h-0.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-red/60 rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.min((event.registration_count / event.max_participants) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center mt-5">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 text-text-tertiary hover:text-brand-red transition-all font-mono text-xs uppercase tracking-widest group/link"
              >
                View all sessions
                <ArrowRight
                  size={12}
                  className="group-hover/link:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </motion.div>
        )}
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 scroll-bounce z-10"
      >
        <ChevronDown size={28} className="text-text-tertiary" />
      </motion.div>
    </section>
  );
}
