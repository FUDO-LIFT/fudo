"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { Instagram } from "lucide-react";
import { useInView } from "framer-motion";

const JOH_INSTAGRAM_URL = "https://instagram.com/joh.ny01";
const SURIYA_INSTAGRAM_URL = "https://instagram.com/suriyyyyaaaa";

function TerminalCredit() {
  const [hovered, setHovered] = useState(false);
  const [displayText, setDisplayText] = useState("");
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-50px" });
  const prefix = "forged by ";
  const username = "@joh.ny01 & @suriyyyyaaaa";
  const fullText = prefix + username;

  useEffect(() => {
    if (isInView) {
      let index = 0;
      const interval = setInterval(() => {
        if (index <= fullText.length) {
          setDisplayText(fullText.slice(0, index));
          index++;
        } else {
          clearInterval(interval);
        }
      }, 70);
      return () => clearInterval(interval);
    }
  }, [isInView, fullText]);

  const prefixPart = displayText.slice(0, prefix.length);
  const usernamePart = displayText.slice(prefix.length);

  // Split usernamePart into its constituent animated parts
  let johPart = "";
  let separatorPart = "";
  let suriyaPart = "";

  if (usernamePart.length > 0) {
    johPart = usernamePart.slice(0, 9); // '@joh.ny01' has length 9
  }
  if (usernamePart.length > 9) {
    separatorPart = usernamePart.slice(9, 12); // ' & ' has length 3
  }
  if (usernamePart.length > 12) {
    suriyaPart = usernamePart.slice(12); // '@suriyyyyaaaa'
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="inline-flex items-center gap-1 font-mono text-[11px] tracking-wider transition-colors duration-300 mt-4 select-none"
      style={{
        color: hovered ? "#FF1A1A" : "rgba(255, 255, 255, 0.3)",
      }}
    >
      <span
        className="transition-colors duration-300"
        style={{ color: hovered ? "#FF1A1A" : "rgba(255, 255, 255, 0.2)" }}
      >
        {"//"}
      </span>
      <span>{prefixPart}</span>
      
      {johPart && (
        <a
          href={JOH_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold transition-all duration-300 hover:text-white hover:underline cursor-pointer"
          style={{
            color: hovered ? "#fff" : "rgba(255, 255, 255, 0.5)",
            textUnderlineOffset: "3px",
            textDecorationColor: "#FF1A1A",
          }}
        >
          {johPart}
        </a>
      )}

      {separatorPart && (
        <span>{separatorPart}</span>
      )}

      {suriyaPart && (
        <a
          href={SURIYA_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold transition-all duration-300 hover:text-white hover:underline cursor-pointer"
          style={{
            color: hovered ? "#fff" : "rgba(255, 255, 255, 0.5)",
            textUnderlineOffset: "3px",
            textDecorationColor: "#FF1A1A",
          }}
        >
          {suriyaPart}
        </a>
      )}

      <span
        className={`inline-block w-1.5 h-3.5 transition-colors duration-300 ${hovered ? "bg-brand-red" : "bg-white/20"} animate-pulse`}
        style={{
          marginLeft: "2px",
        }}
      />
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative bg-bg-primary w-full overflow-hidden pt-16 md:pt-20 pb-12 md:pb-32 border-t border-border-subtle/30">
      {/* Massive ambient text texture — contained behind glass panel */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none opacity-[0.02] overflow-hidden leading-none tracking-tighter"
        aria-hidden="true"
      >
        <h2 className="text-[35vw] md:text-[25vw] font-display whitespace-nowrap">
          IMMOVABLE
        </h2>
        <h2 className="text-[35vw] md:text-[25vw] font-display whitespace-nowrap ml-12 md:ml-32">
          IMMOVABLE
        </h2>
        <h2 className="text-[35vw] md:text-[25vw] font-display whitespace-nowrap -ml-12 md:-ml-32">
          IMMOVABLE
        </h2>
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10 flex flex-col items-center">
        {/* Glassmorphic Panel over the huge text */}
        <div className="w-[calc(100%-1rem)] sm:w-full max-w-4xl bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_1px_1px_rgba(255,255,255,0.08)_inset] flex flex-col md:flex-row items-center justify-between gap-8 md:gap-10 isolate">
          <div className="flex flex-col items-center md:items-start gap-5">
            <Link
              href="/"
              className="flex flex-col sm:flex-row items-center gap-4 group"
            >
              <Image
                src="/logo.png"
                alt="FUDO"
                width={64}
                height={64}
                className="opacity-80 group-hover:opacity-100 transition-all duration-500 drop-shadow-[0_0_15px_rgba(255,26,26,0.3)] group-hover:drop-shadow-[0_0_25px_rgba(255,26,26,0.6)] group-hover:scale-110"
              />

              <span className="font-display text-3xl tracking-[0.2em] text-white">
                FUDO LIFT
              </span>
            </Link>
            <p className="text-text-secondary text-sm max-w-xs text-center md:text-left leading-relaxed">
              The only true discipline is iron. Join Chennai's most unshakeable
              lifting community.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-6">
            <div className="flex items-center gap-4">
              <a
                href="https://instagram.com/fudoliftingclub"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-white/5 rounded-full text-text-secondary hover:text-white hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-300 ring-1 ring-white/10"
                aria-label="Instagram"
              >
                <Instagram size={28} />
              </a>
              <a
                href="https://chat.whatsapp.com/Jl32ETp8rWMD8SYWRzTdTf?mode=gi_t"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-white/5 rounded-full text-text-secondary hover:text-white hover:bg-brand-red/20 hover:shadow-[0_0_15px_rgba(255,26,26,0.2)] transition-all duration-300 ring-1 ring-white/10"
                aria-label="WhatsApp"
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
            <div className="text-center md:text-right space-y-2 mt-2">
              <p className="text-sm text-text-secondary font-mono tracking-wider">
                EST. 2026 · CHENNAI, IN
              </p>
              <p className="text-[11px] text-text-tertiary/60 uppercase tracking-widest font-mono">
                © {new Date().getFullYear()} FUDO LIFTING CLUB. ALL RIGHTS
                RESERVED.
              </p>
              <TerminalCredit />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
