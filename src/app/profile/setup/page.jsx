"use client";

import { useState, useEffect, useRef, forwardRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  Instagram,
  Shield,
  Dumbbell,
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  AlertCircle,
  Flame,
  Zap,
  Crown,
  Edit3,
  ChevronRight,
} from "lucide-react";
import { getInitials, getInitialsColor } from "@/lib/utils";

const TOTAL_STEPS = 4;

const stepVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
    filter: "blur(4px)",
  }),
  center: {
    x: 0,
    opacity: 1,
    filter: "blur(0px)",
  },
  exit: (direction) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
    filter: "blur(4px)",
  }),
};

const experienceLevels = [
  {
    value: "beginner",
    label: "Beginner",
    description: "New to lifting or returning after a long break",
    icon: Flame,
    color: "#22C55E",
    bgGlow: "rgba(34, 197, 94, 0.12)",
    emoji: "🌱",
  },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "1-3 years of consistent training",
    icon: Zap,
    color: "#F59E0B",
    bgGlow: "rgba(245, 158, 11, 0.12)",
    emoji: "⚡",
  },
  {
    value: "advanced",
    label: "Advanced",
    description: "3+ years, comfortable with complex movements",
    icon: Crown,
    color: "#FF1A1A",
    bgGlow: "rgba(255, 26, 26, 0.12)",
    emoji: "🔥",
  },
];

export default function ProfileSetupPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  // Form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false); // profile exists in DB
  const [editMode, setEditMode] = useState(false); // user clicked "edit"
  const [showSuccess, setShowSuccess] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);

  // Refs
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const emergencyNameRef = useRef(null);

  // Check if profile is "complete" — has all key fields filled
  const checkProfileComplete = () => {
    return !!(
      fullName.trim() &&
      phone.trim() &&
      emergencyName.trim() &&
      emergencyPhone.trim() &&
      experienceLevel
    );
  };

  // Load existing profile data
  useEffect(() => {
    async function loadProfile() {
      if (status === "loading") return;

      try {
        if (!session?.user) {
          router.push("/auth/login");
          return;
        }

        const res = await fetch("/api/profile");
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            const p = data.profile;
            setFullName(p.full_name || "");
            setPhone(p.phone || "");
            setInstagramHandle(p.instagram_handle || "");
            setExperienceLevel(p.experience_level || "beginner");

            // Parse emergency contact (stored as "Name — Phone")
            const ec = p.emergency_contact || "";
            let eName = "",
              ePhone = "";
            if (ec.includes("—")) {
              const parts = ec.split("—").map((s) => s.trim());
              eName = parts[0] || "";
              ePhone = parts[1] || "";
            } else if (ec.includes("-")) {
              const parts = ec.split("-").map((s) => s.trim());
              eName = parts[0] || "";
              ePhone = parts[1] || "";
            } else {
              eName = ec;
            }
            setEmergencyName(eName);
            setEmergencyPhone(ePhone);

            setIsEditing(true);

            // Check completeness
            const complete = !!(
              (p.full_name || "").trim() &&
              (p.phone || "").trim() &&
              eName.trim() &&
              ePhone.trim() &&
              (p.experience_level || "")
            );
            setProfileComplete(complete);
          }
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [session, status]);

  // Auto-focus on step change (only in edit mode)
  useEffect(() => {
    if (!editMode) return;
    const timer = setTimeout(() => {
      if (step === 1) nameRef.current?.focus();
      if (step === 2) phoneRef.current?.focus();
      if (step === 3) emergencyNameRef.current?.focus();
    }, 350);
    return () => clearTimeout(timer);
  }, [step, editMode]);

  const goNext = () => {
    setDirection(1);
    setError(null);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const goBack = () => {
    setDirection(-1);
    setError(null);
    setStep((s) => Math.max(s - 1, 1));
  };

  const enterEditMode = (startStep = 1) => {
    setStep(startStep);
    setEditMode(true);
    setError(null);
  };

  // Step 1: Basic info
  const handleBasicInfoSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Please enter your name");
      return;
    }
    goNext();
  };

  // Step 2: Contact details (optional — can skip)
  const handleContactSubmit = (e) => {
    e.preventDefault();
    goNext();
  };

  // Step 3: Emergency contact (optional — can skip)
  const handleEmergencySubmit = (e) => {
    e.preventDefault();
    goNext();
  };

  // Step 4: Experience level → save
  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      const emergencyContact =
        emergencyName && emergencyPhone
          ? `${emergencyName.trim()} — ${emergencyPhone.trim()}`
          : emergencyName || emergencyPhone || "";

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          instagram_handle: instagramHandle.trim() || null,
          emergency_contact: emergencyContact || null,
          experience_level: experienceLevel,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save profile");
      }

      setShowSuccess(true);
      setProfileComplete(checkProfileComplete());
      setEditMode(false);
      setTimeout(() => {
        router.push("/profile");
      }, 1200);
    } catch (err) {
      setError(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  // ——— Loading state ———
  if (loading || status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-red border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary font-display text-sm tracking-widest animate-pulse">
            LOADING PROFILE...
          </p>
        </div>
      </div>
    );
  }

  // ——— Success animation ———
  if (showSuccess) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 15,
              delay: 0.1,
            }}
            className="w-20 h-20 rounded-full bg-success/10 border-2 border-success flex items-center justify-center mx-auto mb-6"
          >
            <Check size={40} className="text-success" />
          </motion.div>
          <h2 className="font-display text-2xl mb-2">PROFILE UPDATED</h2>
          <p className="text-text-secondary text-sm">
            Redirecting to your profile...
          </p>
        </motion.div>
      </div>
    );
  }

  // ——— SUMMARY VIEW (profile is complete, not in edit mode) ———
  if (isEditing && profileComplete && !editMode) {
    const currentLevel =
      experienceLevels.find((l) => l.value === experienceLevel) ||
      experienceLevels[0];
    const emergencyContact =
      emergencyName && emergencyPhone
        ? `${emergencyName} — ${emergencyPhone}`
        : emergencyName || emergencyPhone || "";

    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Header */}
          <motion.div
            className="text-center mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Image
              src="/logo.png"
              alt="FUDO"
              width={48}
              height={48}
              className="mx-auto mb-3"
            />
            <h1 className="font-display text-xl tracking-wider">
              YOUR PROFILE
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Everything looks good
            </p>
          </motion.div>

          {/* Profile Summary Card */}
          <motion.div
            className="bg-bg-secondary border border-border-subtle rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* Profile header with avatar */}
            <div className="px-6 pt-6 pb-4 border-b border-border-subtle/50 flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white shrink-0"
                style={{ backgroundColor: getInitialsColor(fullName) }}
              >
                {getInitials(fullName)}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-display text-lg tracking-wide truncate">
                  {fullName}
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-sm">{currentLevel.emoji}</span>
                  <span className="text-sm text-text-secondary">
                    {currentLevel.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Details list */}
            <div className="divide-y divide-border-subtle/50">
              <SummaryRow
                icon={<Phone size={15} className="text-brand-red" />}
                label="Phone"
                value={phone}
                onEdit={() => enterEditMode(2)}
              />

              <SummaryRow
                icon={<Instagram size={15} className="text-brand-red" />}
                label="Instagram"
                value={
                  instagramHandle ? `@${instagramHandle.replace("@", "")}` : ""
                }
                onEdit={() => enterEditMode(1)}
              />

              <SummaryRow
                icon={<Shield size={15} className="text-brand-red" />}
                label="Emergency Contact"
                value={emergencyContact}
                onEdit={() => enterEditMode(3)}
              />

              <SummaryRow
                icon={<Dumbbell size={15} className="text-brand-red" />}
                label="Experience"
                value={
                  <span className="flex items-center gap-1.5">
                    <span>{currentLevel.emoji}</span>
                    <span>{currentLevel.label}</span>
                  </span>
                }
                onEdit={() => enterEditMode(4)}
              />
            </div>

            {/* Edit All button */}
            <div className="p-4">
              <button
                onClick={() => enterEditMode(1)}
                className="w-full h-11 px-6 inline-flex items-center justify-center font-display tracking-wider text-sm font-semibold rounded-lg transition-all duration-200 border border-border-subtle text-text-primary bg-bg-primary hover:border-brand-red hover:text-brand-red"
              >
                <Edit3 size={14} className="mr-2" />
                EDIT PROFILE
              </button>
            </div>
          </motion.div>

          {/* Back to profile */}
          <motion.div
            className="text-center mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={() => router.push("/profile")}
              className="text-xs text-text-tertiary hover:text-brand-red transition-colors"
            >
              ← Back to Profile
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // ——— MULTI-STEP EDIT/CREATE FORM ———
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Image
            src="/logo.png"
            alt="FUDO"
            width={48}
            height={48}
            className="mx-auto mb-3"
          />
          <h1 className="font-display text-xl tracking-wider">
            {isEditing ? "UPDATE PROFILE" : "COMPLETE YOUR PROFILE"}
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {isEditing
              ? "Keep your details up to date"
              : "Tell us about yourself"}
          </p>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          className="flex gap-2 mb-6 px-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full overflow-hidden bg-bg-elevated transition-colors duration-300"
            >
              <motion.div
                className="h-full rounded-full"
                initial={false}
                animate={{
                  width: i < step ? "100%" : "0%",
                  backgroundColor: i < step ? "#FF1A1A" : "#333",
                }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              />
            </div>
          ))}
        </motion.div>

        {/* Card */}
        <div className="bg-bg-secondary border border-border-subtle rounded-xl p-6 relative overflow-hidden min-h-[340px]">
          {/* Back button */}
          <AnimatePresence>
            {step > 1 && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={goBack}
                className="absolute top-6 right-6 p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors z-10"
              >
                <ArrowLeft size={18} />
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait" custom={direction}>
            {/* ——— STEP 1: Basic Info ——— */}
            {step === 1 && (
              <motion.div
                key="step-1"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <StepHeader
                  icon={<User size={16} className="text-brand-red" />}
                  title="BASIC INFO"
                  subtitle="Let's start with the essentials"
                />

                <form onSubmit={handleBasicInfoSubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <FormInput
                    ref={nameRef}
                    label="Full Name"
                    placeholder="Your name"
                    value={fullName}
                    onChange={(v) => {
                      setFullName(v);
                      setError(null);
                    }}
                    required
                    autoComplete="name"
                  />

                  <FormInput
                    label="Instagram"
                    placeholder="@yourhandle"
                    value={instagramHandle}
                    onChange={setInstagramHandle}
                    icon={
                      <Instagram size={16} className="text-text-tertiary" />
                    }
                    helperText="Optional — connect with the community"
                  />

                  <SubmitButton>
                    CONTINUE <ArrowRight size={16} className="ml-1.5" />
                  </SubmitButton>
                </form>
              </motion.div>
            )}

            {/* ——— STEP 2: Contact ——— */}
            {step === 2 && (
              <motion.div
                key="step-2"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <StepHeader
                  icon={<Phone size={16} className="text-brand-red" />}
                  title="CONTACT"
                  subtitle="How can we reach you?"
                />

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <FormInput
                    ref={phoneRef}
                    label="Phone Number"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={setPhone}
                    type="tel"
                    autoComplete="tel"
                    helperText="Optional — for session updates"
                  />

                  <div className="pt-2 space-y-2">
                    <SubmitButton>
                      CONTINUE <ArrowRight size={16} className="ml-1.5" />
                    </SubmitButton>
                    <button
                      type="submit"
                      className="w-full text-center text-xs text-text-tertiary hover:text-text-secondary transition-colors py-2"
                    >
                      Skip for now
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* ——— STEP 3: Emergency Contact ——— */}
            {step === 3 && (
              <motion.div
                key="step-3"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <StepHeader
                  icon={<Shield size={16} className="text-brand-red" />}
                  title="SAFETY FIRST"
                  subtitle="Someone we can contact in an emergency"
                />

                <form onSubmit={handleEmergencySubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <FormInput
                    ref={emergencyNameRef}
                    label="Emergency Contact Name"
                    placeholder="Parent, partner, or friend"
                    value={emergencyName}
                    onChange={setEmergencyName}
                    autoComplete="off"
                  />

                  <FormInput
                    label="Their Phone Number"
                    placeholder="+91 98765 43210"
                    value={emergencyPhone}
                    onChange={setEmergencyPhone}
                    type="tel"
                    autoComplete="off"
                  />

                  <div className="pt-2 space-y-2">
                    <SubmitButton>
                      CONTINUE <ArrowRight size={16} className="ml-1.5" />
                    </SubmitButton>
                    <button
                      type="submit"
                      className="w-full text-center text-xs text-text-tertiary hover:text-text-secondary transition-colors py-2"
                    >
                      Skip for now
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* ——— STEP 4: Experience Level ——— */}
            {step === 4 && (
              <motion.div
                key="step-4"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <StepHeader
                  icon={<Dumbbell size={16} className="text-brand-red" />}
                  title="YOUR LEVEL"
                  subtitle="Where are you on your lifting journey?"
                />

                <ErrorDisplay error={error} />

                {/* Experience cards */}
                <div className="space-y-3 mb-6">
                  {experienceLevels.map((level, i) => {
                    const isSelected = experienceLevel === level.value;
                    return (
                      <motion.button
                        key={level.value}
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        onClick={() => setExperienceLevel(level.value)}
                        className={`w-full text-left rounded-xl p-4 border transition-all duration-300 relative overflow-hidden ${
                          isSelected
                            ? "border-transparent"
                            : "border-border-subtle bg-bg-primary hover:border-border-active/30"
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: level.bgGlow,
                                borderColor: level.color,
                                boxShadow: `0 0 20px ${level.bgGlow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 ${
                              isSelected ? "scale-110" : "bg-bg-elevated"
                            }`}
                            style={
                              isSelected
                                ? { backgroundColor: `${level.color}20` }
                                : undefined
                            }
                          >
                            <span className="text-lg">{level.emoji}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm">
                                {level.label}
                              </span>
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 20,
                                  }}
                                >
                                  <Check
                                    size={14}
                                    style={{ color: level.color }}
                                  />
                                </motion.div>
                              )}
                            </div>
                            <p className="text-xs text-text-secondary mt-0.5 leading-snug">
                              {level.description}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all duration-200 ${
                              isSelected ? "" : "border-border-subtle"
                            }`}
                            style={
                              isSelected
                                ? { borderColor: level.color }
                                : undefined
                            }
                          >
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  type: "spring",
                                  stiffness: 500,
                                  damping: 25,
                                }}
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: level.color }}
                              />
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full h-12 px-6 inline-flex items-center justify-center font-display tracking-wider text-base font-semibold rounded-lg transition-all duration-200 press-scale bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-[0_0_20px_rgba(255,26,26,0.3)] focus:outline-none focus:ring-2 focus:ring-brand-red/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin mr-2" />
                      SAVING...
                    </>
                  ) : isEditing ? (
                    "SAVE CHANGES"
                  ) : (
                    <>
                      LET&apos;S GO <Flame size={16} className="ml-1.5" />
                    </>
                  )}
                </button>

                {(isEditing || editMode) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (profileComplete) {
                        setEditMode(false);
                      } else {
                        router.push("/profile");
                      }
                    }}
                    className="w-full text-center text-xs text-text-tertiary hover:text-text-secondary transition-colors py-3 mt-1"
                  >
                    Cancel
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Step indicator */}
        <motion.p
          className="text-center text-xs text-text-tertiary mt-4 font-mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          STEP {step} OF {TOTAL_STEPS}
        </motion.p>
      </div>
    </div>
  );
}

// ——— Summary Row Component ———

function SummaryRow({ icon, label, value, onEdit }) {
  const isEmpty = !value || (typeof value === "string" && !value.trim());

  return (
    <button
      onClick={onEdit}
      className="w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-bg-elevated/50 transition-colors group"
    >
      <div className="w-8 h-8 rounded-lg bg-brand-red/8 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-text-tertiary uppercase tracking-wider mb-0.5">
          {label}
        </p>
        {isEmpty ? (
          <p className="text-sm text-text-tertiary italic">Not set</p>
        ) : (
          <p className="text-sm text-text-primary truncate">{value}</p>
        )}
      </div>
      <ChevronRight
        size={15}
        className="text-text-tertiary group-hover:text-brand-red transition-colors shrink-0"
      />
    </button>
  );
}

// ——— Shared Sub-components ———

function StepHeader({ icon, title, subtitle }) {
  return (
    <>
      <div className="flex items-center gap-2.5 mb-1">
        <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center">
          {icon}
        </div>
        <h2 className="font-display text-xl">{title}</h2>
      </div>
      <p className="text-text-secondary text-sm mb-6 ml-[42px]">{subtitle}</p>
    </>
  );
}

function ErrorDisplay({ error }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          className="p-3 rounded-lg bg-error/10 border border-error/20 flex items-start gap-3 text-error text-sm overflow-hidden"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p>{error}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const FormInput = forwardRef(
  (
    {
      label,
      placeholder,
      value,
      onChange,
      type = "text",
      required,
      autoComplete,
      icon,
      helperText,
    },
    ref,
  ) => (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-text-primary">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-12 bg-bg-primary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-tertiary transition-colors duration-200 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 ${
            icon ? "pl-11 pr-4" : "px-4"
          }`}
          required={required}
          autoComplete={autoComplete}
        />
      </div>
      {helperText && <p className="text-xs text-text-tertiary">{helperText}</p>}
    </div>
  ),
);
FormInput.displayName = "FormInput";

function SubmitButton({ children }) {
  return (
    <button
      type="submit"
      className="w-full h-12 px-6 inline-flex items-center justify-center font-display tracking-wider text-base font-semibold rounded-lg transition-all duration-200 press-scale bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-[0_0_20px_rgba(255,26,26,0.3)] focus:outline-none focus:ring-2 focus:ring-brand-red/50 relative overflow-hidden"
    >
      {children}
    </button>
  );
}
