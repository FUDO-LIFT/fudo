"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Marquee from "@/components/home/Marquee";

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Image
            src="/logo.png"
            alt="FUDO Lifting Club"
            width={120}
            height={120}
            className="mx-auto mb-8 opacity-80"
          />

          <h1 className="font-display text-4xl md:text-6xl mb-4 tracking-wider">
            ABOUT FUDO
          </h1>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            A community forged in iron. Built on discipline. Bound by fire.
          </p>
        </motion.div>
      </section>

      <Marquee />

      {/* The Name */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-3xl md:text-4xl mb-6">THE NAME</h2>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 items-center">
            <div className="text-center">
              <span className="text-[6rem] md:text-[8rem] font-bold text-border-subtle leading-none select-none block">
                不動
              </span>
              <p className="text-text-tertiary text-sm mt-2">
                Fudō — &quot;Immovable&quot;
              </p>
            </div>
            <div className="space-y-4 text-text-secondary leading-relaxed">
              <p>
                <span className="text-text-primary font-medium">
                  Fudo Myō-ō (不動明王)
                </span>{" "}
                is the wrathful Buddhist deity of immovable resolve. He sits in
                flames, holding a sword to cut through delusion and a rope to
                bind the ego.
              </p>
              <p>
                In Japanese martial arts, Fudo represents the mind that cannot
                be moved — the state of absolute focus and commitment,
                regardless of external chaos.
              </p>
              <p>
                We named our club after him because lifting is not about being
                strong. It&apos;s about being{" "}
                <span className="text-text-primary font-medium">unmovable</span>{" "}
                in your commitment to the practice.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <div className="gradient-divider max-w-4xl mx-auto" />

      {/* The Club */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <h2 className="font-display text-3xl md:text-4xl mb-6">THE CLUB</h2>
          <p className="text-text-secondary leading-relaxed">
            FUDO Lifting Club was founded in Chennai, India in 2026 with a
            simple mission: create a space where people lift with intention,
            train with discipline, and grow together as a community.
          </p>
          <p className="text-text-secondary leading-relaxed">
            We are not a commercial gym. We are not a fitness brand. We are a
            practice — a sangha of lifters who believe the barbell is a teacher,
            the gym is a dojo, and every session is an opportunity to become
            someone greater than who walked in.
          </p>
          <p className="text-text-secondary leading-relaxed">
            We host open gym sessions, workshops, community meetups, and lifting
            events across Chennai. Whether you&apos;re a beginner picking up a
            barbell for the first time or an advanced lifter chasing a PR,
            there&apos;s a place for you here.
          </p>
        </motion.div>
      </section>

      <div className="gradient-divider max-w-4xl mx-auto" />

      {/* Values */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-display text-3xl md:text-4xl mb-8">OUR CODE</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "DISCIPLINE",
                desc: "Show up consistently. Follow the program. The results will follow. No shortcuts.",
              },
              {
                title: "FIRE",
                desc: "Train with intensity and purpose. Every rep counts. Every set matters. Bring your fire.",
              },
              {
                title: "COMMUNITY",
                desc: "We lift alone, but we grow together. Spot each other. Share knowledge. Build bonds.",
              },
            ].map((value) => (
              <div
                key={value.title}
                className="p-6 bg-bg-secondary border border-border-subtle rounded-xl"
              >
                <h3 className="font-display text-xl text-brand-red mb-3">
                  {value.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Location */}
      <section className="px-4 py-16 md:py-24 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-text-tertiary text-sm uppercase tracking-widest mb-2">
            Based in
          </p>
          <p className="font-display text-3xl md:text-4xl">CHENNAI, INDIA</p>
          <p className="text-text-secondary mt-2">Est. 2026</p>
        </motion.div>
      </section>
    </div>
  );
}
