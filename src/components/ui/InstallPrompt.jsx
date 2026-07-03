"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share, PlusSquare, X } from "lucide-react";

export default function InstallPrompt() {
  const [isVisible, setIsVisible] = useState(false);
  const [platform, setPlatform] = useState("other");

  useEffect(() => {
    // Check if already in standalone mode (installed)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone ||
      document.referrer.includes("android-app://");

    if (isStandalone) return;

    // Detect platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    if (isIos) setPlatform("ios");
    else if (isAndroid) setPlatform("android");

    // Show prompt after 5 seconds if not on desktop
    const isMobile = isIos || isAndroid;
    if (isMobile) {
      const timer = setTimeout(() => {
        const dismissed = localStorage.getItem("fudo-install-prompt-dismissed");
        if (!dismissed) {
          setIsVisible(true);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("fudo-install-prompt-dismissed", "true");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 left-4 right-4 z-[60] md:hidden"
        >
          <div className="bg-bg-elevated/95 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-brand-red" />

            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 p-1 text-text-tertiary hover:text-white transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex gap-4 items-start pr-6">
              <div className="w-12 h-12 rounded-xl bg-brand-red flex items-center justify-center shrink-0 shadow-lg shadow-brand-red/20">
                <PlusSquare className="text-white" size={24} />
              </div>
              <div>
                <h3 className="font-display text-lg tracking-wider text-white">
                  Add to Home Screen
                </h3>
                <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                  Install FUDO Lifting Club for a faster, full-screen
                  experience.
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-text-tertiary uppercase tracking-tighter">
              {platform === "ios" ? (
                <div className="flex items-center gap-2">
                  <span>Tap</span>
                  <Share size={14} className="text-brand-red" />
                  <span>then "Add to Home Screen"</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>Open menu then "Install App"</span>
                </div>
              )}
              <span className="text-brand-red/50">✦ 不動 ✦</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
