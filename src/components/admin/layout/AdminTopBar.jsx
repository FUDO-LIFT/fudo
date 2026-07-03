"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminTopBar() {
  const pathname = usePathname();

  // Map path to title
  const getTitle = (path) => {
    if (path === "/admin") return "DASHBOARD";
    if (path.startsWith("/admin/events/new")) return "NEW EVENT";
    if (path.includes("/registrations")) return "REGISTRATIONS";
    if (path.includes("/checkin")) return "LIVE CHECK-IN";
    if (path.includes("/edit")) return "EDIT EVENT";
    if (path.startsWith("/admin/events")) return "EVENTS";
    if (path.startsWith("/admin/members")) return "MEMBERS";
    return "ADMIN";
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-bg-primary/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 md:hidden">
      <div className="flex items-center gap-2">
        <Link href="/">
          <Image src="/logo.png" alt="FUDO" width={24} height={24} />
        </Link>
        <div className="bg-brand-red/10 px-1.5 py-0.5 rounded border border-brand-red/20">
          <span className="font-mono text-[10px] font-bold text-brand-red leading-none">
            ADMIN
          </span>
        </div>
      </div>
      <h1 className="font-display text-sm tracking-widest text-text-primary truncate max-w-[180px]">
        {getTitle(pathname)}
      </h1>
      <div className="w-6" /> {/* Spacer for balance */}
    </header>
  );
}
