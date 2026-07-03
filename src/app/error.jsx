"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";

import Link from "next/link";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg-primary flex flex-center items-center justify-center px-4">
      <div className="max-w-md w-full text-center py-12 px-8 bg-bg-elevated rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-brand-red opacity-50" />

        <div className="w-20 h-20 bg-brand-red/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-brand-red/20">
          <span className="text-4xl text-brand-red">!</span>
        </div>

        <h2 className="font-display text-3xl tracking-wider text-white mb-4 uppercase">
          Something went wrong
        </h2>

        <p className="text-text-secondary text-sm mb-10 leading-relaxed font-body">
          The iron was too hot, or we hit a snag. We've logged the issue and are
          working to stabilize the platform.
        </p>

        <div className="flex flex-col gap-4">
          <Button onClick={reset} variant="primary" fullWidth>
            Try Again
          </Button>
          <Link href="/" className="w-full">
            <Button variant="secondary" fullWidth>
              Back to Home
            </Button>
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-white/5">
          <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">
            FUDO LIFTING CLUB ✦ ERROR RECOVERY
          </p>
        </div>
      </div>
    </div>
  );
}
