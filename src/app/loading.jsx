"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] bg-bg-primary flex items-center justify-center">
      <div className="relative flex flex-col items-center gap-8">
        {/* Pulsing Aura */}
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.1, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bg-brand-red blur-[80px] rounded-full"
        />

        {/* Logo Pulsar */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10 w-24 h-24 md:w-32 md:h-32"
        >
          <Image
            src="/logo.png"
            alt="Fudo Loading"
            fill
            className="object-contain"
            priority
          />
        </motion.div>

        {/* Technical Label */}
        <div className="relative z-10 flex flex-col items-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-text-tertiary font-mono text-[10px] tracking-[0.5em] uppercase"
          >
            System Stabilizing
          </motion.p>
          <div className="w-48 h-[1px] bg-white/5 mt-4 overflow-hidden relative">
            <motion.div
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 bg-brand-red w-1/2"
            />
          </div>
        </div>

        {/* 不動 Background Text */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[20vw] text-white/[0.02] pointer-events-none select-none z-0">
          不動
        </div>
      </div>
    </div>
  );
}
