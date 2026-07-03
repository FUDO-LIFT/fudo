"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, Users, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminBottomTabs() {
  const pathname = usePathname();

  // Hide bottom tab navigation on subpages (e.g., creating/editing events, registrations, checkins)
  // to avoid overlapping with fixed bottom action bars on mobile.
  const isSubpage = pathname.split("/").filter(Boolean).length > 2;
  if (isSubpage) return null;

  const tabs = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/events", label: "Events", icon: Calendar },
    { href: "/admin/members", label: "Members", icon: Users },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-bg-primary/95 backdrop-blur-xl border-t border-white/5 px-2 pb-safe md:hidden">
      <div className="flex items-center justify-between max-w-lg mx-auto h-16 relative">
        {tabs.map((tab) => {
          const isActive =
            pathname === tab.href ||
            (tab.href !== "/admin" && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 transition-colors duration-200",
                isActive ? "text-brand-red" : "text-text-tertiary",
              )}
            >
              <tab.icon
                size={20}
                className={cn(
                  "transition-transform duration-200",
                  isActive && "scale-110",
                )}
              />
              <span className="text-[10px] mt-1 font-medium uppercase tracking-tight">
                {tab.label}
              </span>
            </Link>
          );
        })}

        {/* Floating Plus for New Event */}
        <div className="flex-1 flex justify-center -mt-8">
          <Link href="/admin/events/new">
            <div className="w-12 h-12 bg-brand-red rounded-full flex items-center justify-center shadow-[0_8px_20px_rgba(255,26,26,0.4)] active:scale-90 transition-transform">
              <Plus className="text-white" size={24} />
            </div>
          </Link>
        </div>
      </div>
    </nav>
  );
}
