import Image from "next/image";
import Link from "next/link";

export default function AdminHeader() {
  return (
    <header className="bg-bg-primary border-b border-border-subtle">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="FUDO" width={28} height={28} />

          <span className="font-display text-sm tracking-widest text-text-secondary">
            FUDO ADMIN
          </span>
        </div>
        <Link
          href="/"
          className="text-xs text-text-tertiary hover:text-text-secondary transition-colors uppercase tracking-wider"
        >
          Back to Site
        </Link>
      </div>
    </header>
  );
}
