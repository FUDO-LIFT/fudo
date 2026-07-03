"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, Users, Plus, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const navLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/events", label: "Events", icon: Calendar },
    { href: "/admin/members", label: "Members", icon: Users },
  ];

  return (
    <aside className="hidden md:flex flex-col w-60 h-screen fixed left-0 top-0 bg-bg-secondary border-r border-white/5 z-50">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 mb-10">
          <Image src="/logo.png" alt="FUDO" width={32} height={32} />
          <div className="flex flex-col">
            <span className="font-display text-xs tracking-[0.3em] leading-none">
              FUDO
            </span>
            <span className="font-mono text-[9px] text-brand-red font-bold tracking-[0.1em] mt-1">
              ADMIN PANEL
            </span>
          </div>
        </Link>

        <nav className="space-y-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/admin" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative",
                  isActive
                    ? "bg-brand-red/10 text-brand-red"
                    : "text-text-secondary hover:bg-white/5 hover:text-text-primary",
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-brand-red rounded-r-full" />
                )}
                <link.icon
                  size={18}
                  className={cn(
                    "transition-colors",
                    isActive
                      ? "text-brand-red"
                      : "text-text-tertiary group-hover:text-text-primary",
                  )}
                />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        <Link href="/admin/events/new">
          <button className="w-full bg-brand-red hover:bg-brand-red-dark text-white text-sm font-display tracking-widest py-3 rounded-lg shadow-[0_8px_16px_-4px_rgba(255,26,26,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2">
            <Plus size={18} />
            CREATE NEW
          </button>
        </Link>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-tertiary hover:bg-white/5 hover:text-text-primary transition-all"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
