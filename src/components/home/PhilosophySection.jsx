"use client";

import { motion } from "framer-motion";

export default function PhilosophySection() {
  return (
    <section className="px-4 py-12 md:py-16 max-w-6xl mx-auto">
      <div className="gradient-divider mb-16" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
        {/* Kanji */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center"
        >
          <span className="text-[8rem] md:text-[12rem] font-bold text-border-subtle leading-none select-none">
            不動
          </span>
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-4"
        >
          <h2 className="font-display text-3xl md:text-4xl">
            THE FUDO PHILOSOPHY
          </h2>
          <p className="text-text-secondary leading-relaxed text-base md:text-lg">
            Named after{" "}
            <span className="text-text-primary font-medium">
              Fudo Myō-ō (不動明王)
            </span>{" "}
            — the immovable king of Buddhist wisdom — FUDO Lifting Club is built
            on the principles of unwavering discipline, inner fire, and
            relentless pursuit of strength.
          </p>
          <p className="text-text-secondary leading-relaxed text-base md:text-lg">
            We are not a gym. We are a practice. Every rep is a meditation.
            Every session is a forging. You come to the iron not to escape your
            life — but to build the resolve to face it.
          </p>
          <p className="text-text-primary font-medium leading-relaxed text-base md:text-lg">
            Show up. Lift heavy. Leave better.
          </p>
        </motion.div>
      </div>

      <div className="gradient-divider mt-16" />
    </section>
  );
}
