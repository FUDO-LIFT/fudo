"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

export function Toast({ id, message, type, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), 4000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const icons = {
    success: <CheckCircle size={18} className="text-success" />,
    error: <AlertCircle size={18} className="text-error" />,
    info: <Info size={18} className="text-blue-400" />,
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl bg-bg-elevated border border-border-subtle",
        "shadow-lg shadow-black/30 animate-in slide-in-from-top-2",
        "min-w-[300px] max-w-[420px]",
      )}
    >
      {icons[type]}
      <p className="text-sm text-text-primary flex-1">{message}</p>
      <button
        onClick={() => onDismiss(id)}
        className="text-text-tertiary hover:text-text-primary transition-colors p-0.5"
      >
        <X size={14} />
      </button>
    </div>
  );
}

// Toast Container — place in root layout
export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      setToasts((prev) => [...prev, e.detail]);
    };
    window.addEventListener("toast", handler);
    return () => window.removeEventListener("toast", handler);
  }, []);

  const dismiss = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} {...t} onDismiss={dismiss} />
      ))}
    </div>
  );
}

// Utility to show toast from anywhere
export function showToast(message, type = "info") {
  const event = new CustomEvent("toast", {
    detail: { id: crypto.randomUUID(), message, type },
  });
  window.dispatchEvent(event);
}
