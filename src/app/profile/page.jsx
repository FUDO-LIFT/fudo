"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Edit3,
  Calendar,
  Instagram,
  Phone,
  Trophy,
  Activity,
  User,
  ChevronRight,
  Clock,
  MapPin,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "next-auth/react";
import { getInitials, getInitialsColor } from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [profile, setProfile] = useState(null);
  const [registrations, setRegistrations] = useState({
    upcoming: [],
    past: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    async function fetchProfileData() {
      if (status === "loading") return;
      try {
        if (!session?.user) {
          router.push("/auth/login");
          return;
        }

        const res = await fetch("/api/profile");
        if (!res.ok) {
          if (res.status === 404) {
            router.push("/profile/setup");
            return;
          }
          throw new Error("Failed to fetch profile");
        }
        const data = await res.json();
        setProfile(data.profile);

        const now = new Date();
        now.setHours(0, 0, 0, 0);

        const upcoming = (data.registrations || []).filter((r) => {
          const eventDate = new Date(r.events.event_date);
          return eventDate >= now && r.status !== "cancelled";
        });

        const past = (data.registrations || []).filter((r) => {
          const eventDate = new Date(r.events.event_date);
          return eventDate < now || r.status === "cancelled";
        });

        setRegistrations({ upcoming, past });
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProfileData();
  }, [session, status]);

  const statusColors = {
    confirmed: "success",
    waitlisted: "warning",
    cancelled: "default",
  };

  if (loading || status === "loading") {
    return (
      <div className="px-4 py-8 md:py-12 max-w-3xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <Skeleton className="w-24 h-24 rounded-full shrink-0" />
          <div className="flex-1 space-y-3 w-full text-center md:text-left">
            <Skeleton className="h-10 w-64 mx-auto md:mx-0" />
            <Skeleton className="h-4 w-40 mx-auto md:mx-0" />
            <div className="flex justify-center md:justify-start gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="space-y-4 pt-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const totalSessions = registrations.past.filter(
    (r) => r.status === "confirmed",
  ).length;

  return (
    <div className="px-4 py-8 md:py-16 max-w-4xl mx-auto">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12"
      >
        <div className="relative group">
          <div
            className="w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center text-3xl font-bold shrink-0 text-white shadow-2xl relative z-10 overflow-hidden"
            style={{ backgroundColor: getInitialsColor(profile.full_name) }}
          >
            {getInitials(profile.full_name)}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <User size={24} />
            </div>
          </div>
          {/* Glow effect using radial gradient (more stable than blur filters) */}
          <div className="absolute -inset-8 bg-[radial-gradient(circle,rgba(255,26,26,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <div className="absolute -inset-1 bg-gradient-to-tr from-brand-red to-orange-500 rounded-full opacity-10 group-hover:opacity-30 transition-opacity duration-300 pointer-events-none" />
        </div>

        <div className="flex-1 text-center md:text-left min-w-0">
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
            <h1 className="font-display text-3xl md:text-4xl uppercase tracking-tighter">
              {profile.full_name}
            </h1>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Badge variant="brand" className="py-1 px-3">
                {profile.experience_level}
              </Badge>
              {profile.role === "admin" && (
                <Badge
                  variant="outline"
                  className="border-brand-red text-brand-red py-1 px-3"
                >
                  ADMIN
                </Badge>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-y-2 gap-x-6 text-text-secondary text-sm mb-6">
            <div className="flex items-center gap-1.5">
              <Clock size={14} className="text-brand-red" />
              <span>
                Joined{" "}
                {new Date(profile.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            {profile.instagram_handle && (
              <a
                href={`https://instagram.com/${profile.instagram_handle.replace("@", "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-brand-red transition-colors"
              >
                <Instagram size={14} />
                <span>@{profile.instagram_handle.replace("@", "")}</span>
              </a>
            )}
            {profile.phone && (
              <div className="flex items-center gap-1.5">
                <Phone size={14} />
                <span>{profile.phone}</span>
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/profile/setup")}
            className="rounded-full px-6 py-2 border-border-subtle hover:border-brand-red transition-all"
          >
            <Edit3 size={14} className="mr-2" />
            EDIT PROFILE
          </Button>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-bg-secondary/50 backdrop-blur-sm border border-border-subtle rounded-2xl p-6 text-center group hover:border-brand-red/50 transition-all"
        >
          <div className="bg-brand-red/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <Activity size={20} className="text-brand-red" />
          </div>
          <p className="text-text-secondary text-xs uppercase tracking-widest mb-1">
            Total Training
          </p>
          <p className="text-2xl font-bold font-display">
            {totalSessions} SESSIONS
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-bg-secondary/50 backdrop-blur-sm border border-border-subtle rounded-2xl p-6 text-center group hover:border-brand-red/50 transition-all"
        >
          <div className="bg-orange-500/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <Trophy size={20} className="text-orange-500" />
          </div>
          <p className="text-text-secondary text-xs uppercase tracking-widest mb-1">
            Skill Level
          </p>
          <p className="text-2xl font-bold font-display uppercase">
            {profile.experience_level}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-bg-secondary/50 backdrop-blur-sm border border-border-subtle rounded-2xl p-6 text-center group hover:border-brand-red/50 transition-all"
        >
          <div className="bg-blue-500/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <Calendar size={20} className="text-blue-500" />
          </div>
          <p className="text-text-secondary text-xs uppercase tracking-widest mb-1">
            Member Since
          </p>
          <p className="text-2xl font-bold font-display uppercase">
            {new Date(profile.created_at).getFullYear()}
          </p>
        </motion.div>
      </div>

      {/* Training History Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-6 w-1 bg-brand-red rounded-full" />
          <h2 className="font-display text-2xl tracking-tight">TRAINING LOG</h2>
        </div>

        {/* Custom Tabs */}
        <div className="flex gap-4 border-b border-border-subtle mb-8">
          {["upcoming", "past"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 px-2 text-sm font-medium transition-all relative ${
                activeTab === tab
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab === "upcoming" ? "UPCOMING SESSIONS" : "PAST SESSIONS"}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red"
                />
              )}
            </button>
          ))}
        </div>

        {/* Log List */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {registrations[activeTab].length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-20 px-6 rounded-3xl border border-dashed border-border-subtle bg-bg-secondary/20"
              >
                <div className="opacity-20 mb-4 flex justify-center">
                  <Activity size={48} />
                </div>
                <h3 className="text-text-primary font-medium mb-1">
                  No sessions found
                </h3>
                <p className="text-text-secondary text-sm max-w-xs mx-auto">
                  {activeTab === "upcoming"
                    ? "You haven't registered for any upcoming sessions yet."
                    : "No past sessions found in your history."}
                </p>
                {activeTab === "upcoming" && (
                  <Button
                    variant="brand"
                    size="sm"
                    className="mt-6 rounded-full"
                    onClick={() => router.push("/sessions")}
                  >
                    Explore Sessions
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="grid gap-4"
              >
                {registrations[activeTab].map((reg, index) => (
                  <motion.div
                    key={reg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group"
                  >
                    <Link
                      href={`/events/${reg.events.slug}`}
                      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red rounded-2xl"
                    >
                      <Card className="p-0 overflow-hidden border-border-subtle hover:border-brand-red/30 bg-bg-secondary/30 backdrop-blur-sm transition-all duration-300">
                        <div className="flex flex-col sm:flex-row sm:items-center">
                          {/* Date Box */}
                          <div className="bg-bg-elevated/50 p-4 sm:p-6 flex flex-col items-center justify-center text-center min-w-[100px] border-b sm:border-b-0 sm:border-r border-border-subtle">
                            <span className="text-[10px] uppercase font-bold tracking-tighter text-text-secondary mb-1">
                              {new Date(
                                reg.events.event_date,
                              ).toLocaleDateString("en-US", { month: "short" })}
                            </span>
                            <span className="text-2xl font-display leading-none">
                              {new Date(reg.events.event_date).getDate()}
                            </span>
                          </div>

                          {/* Content */}
                          <div className="flex-1 p-5 sm:px-8 space-y-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge
                                variant={statusColors[reg.status] || "default"}
                                className="text-[9px] py-0 px-1.5 h-4"
                              >
                                {reg.status}
                              </Badge>
                              {reg.events.difficulty && (
                                <span className="text-[10px] text-text-tertiary uppercase font-medium">
                                  • {reg.events.difficulty.replace("_", " ")}
                                </span>
                              )}
                            </div>
                            <h4 className="text-lg font-display uppercase tracking-tight group-hover:text-brand-red transition-colors">
                              {reg.events.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary pt-1">
                              <div className="flex items-center gap-1.5">
                                <Clock size={12} className="text-brand-red" />
                                <span>
                                  {reg.events.start_time?.slice(0, 5)} -{" "}
                                  {reg.events.end_time?.slice(0, 5) || "Finish"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <MapPin size={12} />
                                <span>{reg.events.location_name}</span>
                              </div>
                            </div>
                          </div>

                          {/* Action */}
                          <div className="p-5 sm:pr-8 flex justify-end">
                            <div className="w-10 h-10 rounded-full border border-border-subtle flex items-center justify-center group-hover:bg-brand-red group-hover:border-brand-red transition-all duration-300">
                              <ChevronRight
                                size={18}
                                className="text-text-secondary group-hover:text-white transition-colors"
                              />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-16 text-center">
        <p className="text-[10px] text-text-tertiary uppercase tracking-widest mb-4">
          FUDO LIFTING CLUB • MEMBER SINCE{" "}
          {new Date(profile.created_at).getFullYear()}
        </p>
        <div className="flex justify-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-text-tertiary hover:text-brand-red"
            onClick={() => router.push("/privacy")}
          >
            PRIVACY
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-text-tertiary hover:text-brand-red"
            onClick={() => router.push("/support")}
          >
            SUPPORT
          </Button>
        </div>
      </div>
    </div>
  );
}
