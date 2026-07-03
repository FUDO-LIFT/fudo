import { clsx } from "clsx";

// Simple cn helper without tailwind-merge (keeping it lean)
export function cn(...inputs) {
  return clsx(inputs);
}

export function formatDate(dateStr, format = "short") {
  // If it's just a date YYYY-MM-DD, add time to avoid timezone shifts
  const normalizedDateStr = dateStr.includes("T")
    ? dateStr
    : `${dateStr}T00:00:00`;
  const date = new Date(normalizedDateStr);
  switch (format) {
    case "card": {
      const day = date
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase();
      const month = date
        .toLocaleDateString("en-US", { month: "short" })
        .toUpperCase();
      const dayNum = date.getDate();
      return `${day} / ${month} ${dayNum}`;
    }
    case "long":
      return date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    case "short":
    default:
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  }
}

export function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffInSeconds < 60) return "just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return formatDate(dateStr, "short");
}

export function formatTime(timeStr) {
  const [hours, minutes] = timeStr.split(":");
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 || 12;
  return `${displayH}:${minutes} ${ampm}`;
}

export function generateSlug(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

export function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getInitialsColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 30%, 25%)`;
}
