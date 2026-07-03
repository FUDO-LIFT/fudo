"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Dumbbell, Info, Lock, Globe } from "lucide-react";
import Button from "@/components/ui/Button";
import ImageUpload from "./ImageUpload";
import { WORKOUT_TYPES, DIFFICULTY_LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function EventForm({
  initialData,
  onSubmit,
  onDelete,
  loading: submitting,
}) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    short_description: initialData?.short_description || "",
    banner_url: initialData?.banner_url || null,
    event_date: initialData?.event_date || "",
    start_time: initialData?.start_time || "",
    end_time: initialData?.end_time || "",
    location_name: initialData?.location_name || "",
    location_url: initialData?.location_url || "",
    apple_location_url: initialData?.apple_location_url || "",
    workout_type: initialData?.workout_type || "strength",
    difficulty: initialData?.difficulty || "all_levels",
    max_participants: initialData?.max_participants || null,
    requires_approval: initialData?.requires_approval ?? true,
    status: initialData?.status || "draft",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const isNew = !initialData;

  return (
    <form onSubmit={handleSubmit} className="space-y-12 pb-20">
      {/* Section 1: Basic Info */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2 text-text-tertiary">
          <Info size={16} />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            Basic Information
          </h2>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Session Title*
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Saturday Morning Open Gym"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Short Description (Max 160 chars)
            </label>
            <textarea
              maxLength={160}
              placeholder="A brief tagline for results listing..."
              value={formData.short_description}
              onChange={(e) =>
                setFormData({ ...formData, short_description: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-3 px-4 text-sm outline-none focus:border-brand-red transition-all h-20 resize-none"
            />

            <p
              className={cn(
                "text-[9px] font-mono text-right mt-1",
                formData.short_description.length > 150
                  ? "text-brand-red"
                  : "text-text-tertiary",
              )}
            >
              {formData.short_description.length} / 160
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Full Description
            </label>
            <textarea
              placeholder="What will happen in this session?"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-3 px-4 text-sm outline-none focus:border-brand-red transition-all h-40"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Banner */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2 text-text-tertiary">
          <Globe size={16} />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            Session Imagery
          </h2>
        </div>
        <ImageUpload
          value={formData.banner_url}
          onChange={(url) => setFormData({ ...formData, banner_url: url })}
        />
      </section>

      {/* Section 3: Schedule */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2 text-text-tertiary">
          <Calendar size={16} />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            Schedule
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Date*
            </label>
            <input
              required
              type="date"
              value={formData.event_date}
              onChange={(e) =>
                setFormData({ ...formData, event_date: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Start Time*
            </label>
            <input
              required
              type="time"
              value={formData.start_time}
              onChange={(e) =>
                setFormData({ ...formData, start_time: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              End Time
            </label>
            <input
              type="time"
              value={formData.end_time || ""}
              onChange={(e) =>
                setFormData({ ...formData, end_time: e.target.value })
              }
              className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Location & Details */}
      <section className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2 text-text-tertiary">
              <MapPin size={16} />
              <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                Location
              </h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                  Location Name*
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Iron Paradise Gym"
                  value={formData.location_name}
                  onChange={(e) =>
                    setFormData({ ...formData, location_name: e.target.value })
                  }
                  className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                  Google Maps URL
                </label>
                <input
                  type="url"
                  placeholder="Paste Google Maps link..."
                  value={formData.location_url || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, location_url: e.target.value })
                  }
                  className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                  Apple Maps URL
                </label>
                <input
                  type="url"
                  placeholder="Paste Apple Maps link (optional)..."
                  value={formData.apple_location_url || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, apple_location_url: e.target.value })
                  }
                  className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2 text-text-tertiary">
              <Dumbbell size={16} />
              <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                Training Details
              </h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                    Type
                  </label>
                  <select
                    value={formData.workout_type}
                    onChange={(e) =>
                      setFormData({ ...formData, workout_type: e.target.value })
                    }
                    className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none appearance-none focus:border-brand-red transition-all"
                  >
                    {Object.entries(WORKOUT_TYPES).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                    Level
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) =>
                      setFormData({ ...formData, difficulty: e.target.value })
                    }
                    className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm appearance-none outline-none focus:border-brand-red transition-all"
                  >
                    {Object.entries(DIFFICULTY_LEVELS).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
                  Max Participants
                </label>
                <input
                  type="number"
                  placeholder="e.g. 30"
                  value={formData.max_participants || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_participants: parseInt(e.target.value) || null,
                    })
                  }
                  className="w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm outline-none focus:border-brand-red transition-all"
                />

                <p className="text-[9px] font-mono text-text-tertiary pl-1 uppercase mt-1 tracking-widest">
                  Leave empty for unlimited
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Settings */}
      <section className="space-y-6 pt-10 border-t border-white/5">
        <div className="flex items-center gap-2 mb-2 text-text-tertiary">
          <Lock size={16} />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            Operational Settings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="flex items-center justify-between p-6 bg-bg-secondary/50 rounded-2xl border border-border-subtle">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest">
                Require Approval
              </p>
              <p className="text-[10px] text-text-tertiary mt-1">
                Founders must manually approve each registration.
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.requires_approval}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  requires_approval: e.target.checked,
                })
              }
              className="w-5 h-5 accent-brand-red"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-text-secondary uppercase font-bold tracking-widest pl-1">
              Session Status
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className={cn(
                "w-full bg-bg-secondary border border-border-subtle rounded-xl py-4 px-4 text-sm appearance-none outline-none focus:border-brand-red transition-all",
                formData.status === "draft"
                  ? "text-text-tertiary"
                  : "text-emerald-400",
              )}
            >
              <option value="draft">DRAFT (HIDDEN)</option>
              <option value="upcoming">PUBLISHED (RESERVATIONS OPEN)</option>
              <option value="live">LIVE (SESSIONS IN PROGRESS)</option>
              <option value="completed">COMPLETED</option>
              <option value="cancelled">CANCELLED</option>
            </select>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Bar for Actions */}
      <div className="fixed bottom-0 left-0 right-0 md:left-60 bg-bg-primary/80 backdrop-blur-xl border-t border-white/5 p-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="text-xs font-mono uppercase tracking-[0.2em] text-text-tertiary hover:text-white transition-colors"
          >
            Cancel
          </button>

          <div className="flex items-center gap-4">
            {!isNew && onDelete && (
              <Button
                type="button"
                variant="secondary"
                onClick={onDelete}
                className="h-12 px-6 border-brand-red/25 text-brand-red hover:bg-brand-red/10 font-display tracking-widest"
              >
                DELETE SESSION
              </Button>
            )}
            <Button
              type="submit"
              loading={submitting}
              className="font-display tracking-widest h-12 px-10 min-w-[160px]"
            >
              {isNew
                ? formData.status === "draft"
                  ? "SAVE DRAFT"
                  : "PUBLISH SESSION"
                : "UPDATE SESSION"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
