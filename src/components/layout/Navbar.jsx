"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, User, LogOut } from "lucide-react";
import Button from "@/components/ui/Button";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session, status } = useSession();

  const user = session?.user;
  const role = user?.role;

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const navLinks = [
    { href: "/events", label: "Sessions" },
    { href: "/about", label: "About" },
  ];

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 flex justify-center pointer-events-none">
      <nav className="pointer-events-auto w-full max-w-5xl bg-bg-elevated/80 backdrop-blur-2xl border border-border-subtle/60 rounded-2xl shadow-[0_12px_40px_-12px_rgba(0,0,0,0.8),0_1px_1px_rgba(255,255,255,0.06)_inset] relative transition-[border-color,background-color,box-shadow] duration-300">
        <div className="absolute inset-0 rounded-2xl shadow-[0_0_20px_rgba(255,26,26,0.04)] pointer-events-none" />
        <div className="py-4 px-5 md:px-8 flex items-center justify-between relative z-10">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="relative group">
              <div className="absolute -inset-1 bg-brand-red opacity-0 group-hover:opacity-20 blur transition-opacity rounded-full" />
              <Image
                src="/logo.png"
                alt="FUDO Lifting Club"
                width={64}
                height={64}
                priority
                className="relative z-10 w-12 h-12 md:w-16 md:h-16"
              />
            </div>
            <span className="font-display text-base sm:text-lg tracking-[0.15em]">
              FUDO LIFTING CLUB
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors uppercase tracking-wider relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-brand-red transition-[width] group-hover:w-full" />
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-4">
                {role === "admin" && (
                  <Link href="/admin">
                    <Button
                      variant="brand"
                      size="sm"
                      className="shadow-[0_4px_20px_rgba(255,26,26,0.3)] font-display tracking-widest text-[10px]"
                    >
                      ADMIN PANEL
                    </Button>
                  </Link>
                )}
                <Link href="/profile">
                  <Button variant="ghost" size="sm">
                    <User size={16} className="mr-2" />
                    Profile
                  </Button>
                </Link>
                <Button variant="secondary" size="sm" onClick={handleSignOut}>
                  <LogOut size={16} className="mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link href="/auth/login">
                <Button
                  variant="secondary"
                  size="sm"
                  className="shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                >
                  <User size={16} className="mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors active:scale-95"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-[calc(100%+0.5rem)] left-0 right-0 bg-bg-elevated/95 backdrop-blur-2xl border border-border-subtle/60 rounded-2xl shadow-xl overflow-hidden z-20">
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-base font-medium text-text-secondary hover:text-text-primary transition-colors uppercase tracking-wider py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  {role === "admin" && (
                    <Link
                      href="/admin"
                      className="block text-base font-bold text-brand-red hover:text-white transition-colors uppercase tracking-widest py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    className="block text-base font-medium text-text-secondary hover:text-text-primary transition-colors uppercase tracking-wider py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={handleSignOut}
                  >
                    <LogOut size={16} className="mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="secondary" size="sm" fullWidth>
                    <User size={16} className="mr-2" />
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
