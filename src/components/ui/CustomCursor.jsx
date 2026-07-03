"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Hide on mobile devices
    if (window.matchMedia("(max-width: 768px)").matches) return;

    const updateMousePosition = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = "1";
        cursorRef.current.style.transform = `translate3d(${e.clientX - 300}px, ${e.clientY - 300}px, 0)`;
      }
    };

    const handleMouseLeave = () => {
      if (cursorRef.current) cursorRef.current.style.opacity = "0";
    };

    window.addEventListener("mousemove", updateMousePosition);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="pointer-events-none fixed top-0 left-0 z-[100] w-[600px] h-[600px] rounded-full transition-opacity duration-500 opacity-0"
      style={{
        background:
          "radial-gradient(circle, rgba(255,26,26,0.04) 0%, rgba(0,0,0,0) 65%)",
        willChange: "transform",
      }}
    />
  );
}
