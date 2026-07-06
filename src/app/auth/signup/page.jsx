"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Mail,
  Lock,
  User,
  Loader2,
} from "lucide-react";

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

const shakeVariants = {
  shake: {
    x: [0, -8, 8, -6, 6, -3, 3, 0],
    transition: { duration: 0.4 },
  },
};

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  // Form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Refs for OTP inputs
  const otpRefs = useRef([]);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // Auto-focus on step change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (step === 1) nameRef.current?.focus();
      if (step === 2) emailRef.current?.focus();
      if (step === 3) otpRefs.current[0]?.focus();
      if (step === 4) passwordRef.current?.focus();
    }, 350);
    return () => clearTimeout(timer);
  }, [step]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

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

  // ——— Step 1: Name ———
  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Please enter your name");
      return;
    }
    goNext();
  };

  // ——— Step 2: Email → send OTP ———
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code");

      setResendCooldown(60);
      goNext();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ——— Step 3: OTP verify ———
  const handleOtpChange = (index, value) => {
    // Allow only digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setError(null);

    // Auto-advance
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 filled
    if (digit && index === 5) {
      const fullCode = newOtp.join("");
      if (fullCode.length === 6) {
        verifyOTP(fullCode);
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted.length === 6) {
      const newOtp = pasted.split("");
      setOtp(newOtp);
      otpRefs.current[5]?.focus();
      verifyOTP(pasted);
    }
  };

  const verifyOTP = async (code) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      setOtpVerified(true);

      // Brief success animation then advance
      setTimeout(() => {
        goNext();
      }, 800);
    } catch (err) {
      setError(err.message);
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resend");

      setResendCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ——— Step 4: Password → signup ———
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create account
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      // Auto-login
      const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginResult?.error) {
        router.push("/auth/login");
        return;
      }

      router.push("/profile/setup");
    } catch (err) {
      setError(err.message || "An error occurred during sign up");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 relative">
      <div className="absolute inset-0 asanoha-pattern opacity-20 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,26,26,0.06),transparent_70%)] pointer-events-none" />
      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Image
            src="/logo.png"
            alt="FUDO"
            width={56}
            height={56}
            priority
            className="mx-auto mb-3"
          />
          <h1 className="font-display text-2xl tracking-wider">
            FUDO LIFTING CLUB
          </h1>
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
                  width: i < step ? "100%" : i === step - 1 ? "100%" : "0%",
                  backgroundColor: i < step ? "#FF1A1A" : "#333",
                }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              />
            </div>
          ))}
        </motion.div>

        {/* Card */}
        <div className="bg-bg-secondary border border-border-subtle rounded-xl p-6 relative overflow-hidden min-h-[320px]">
          {/* Back button */}
          <AnimatePresence>
            {step > 1 && step <= 4 && !otpVerified && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={step === 3 ? undefined : goBack}
                disabled={step === 3 && loading}
                className={`absolute top-6 right-6 p-1.5 rounded-lg transition-colors z-10 ${
                  step === 3
                    ? "text-text-tertiary cursor-not-allowed"
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated"
                }`}
                title={step === 3 ? "Verify to continue" : "Go back"}
              >
                <ArrowLeft size={18} />
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait" custom={direction}>
            {/* ——— STEP 1: Name ——— */}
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
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center">
                    <User size={16} className="text-brand-red" />
                  </div>
                  <h2 className="font-display text-xl">
                    WHAT&apos;S YOUR NAME?
                  </h2>
                </div>
                <p className="text-text-secondary text-sm mb-6 ml-[42px]">
                  Let&apos;s start with the basics
                </p>

                <form onSubmit={handleNameSubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-primary">
                      Full Name
                    </label>
                    <input
                      ref={nameRef}
                      type="text"
                      placeholder="Your name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setError(null);
                      }}
                      className="w-full h-12 px-4 bg-bg-primary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-tertiary transition-colors duration-200 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
                      required
                      autoComplete="name"
                    />
                  </div>
                  <SubmitButton loading={false}>
                    CONTINUE <ArrowRight size={16} className="ml-1.5" />
                  </SubmitButton>
                </form>
              </motion.div>
            )}

            {/* ——— STEP 2: Email ——— */}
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
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center">
                    <Mail size={16} className="text-brand-red" />
                  </div>
                  <h2 className="font-display text-xl">YOUR EMAIL</h2>
                </div>
                <p className="text-text-secondary text-sm mb-6 ml-[42px]">
                  We&apos;ll send a verification code
                </p>

                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-primary">
                      Email Address
                    </label>
                    <input
                      ref={emailRef}
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      className="w-full h-12 px-4 bg-bg-primary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-tertiary transition-colors duration-200 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
                      required
                      autoComplete="email"
                    />
                  </div>
                  <SubmitButton loading={loading}>
                    {loading ? "SENDING CODE..." : "SEND CODE"}
                  </SubmitButton>
                </form>
              </motion.div>
            )}

            {/* ——— STEP 3: OTP ——— */}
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
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center">
                    {otpVerified ? (
                      <Check size={16} className="text-success" />
                    ) : (
                      <Mail size={16} className="text-brand-red" />
                    )}
                  </div>
                  <h2 className="font-display text-xl">
                    {otpVerified ? "VERIFIED!" : "CHECK YOUR EMAIL"}
                  </h2>
                </div>
                <p className="text-text-secondary text-sm mb-6 ml-[42px]">
                  {otpVerified ? (
                    <span className="text-success">
                      Email verified successfully ✓
                    </span>
                  ) : (
                    <>
                      Code sent to{" "}
                      <span className="text-text-primary font-medium">
                        {email}
                      </span>
                    </>
                  )}
                </p>

                {!otpVerified && (
                  <>
                    <ErrorDisplay error={error} />

                    {/* OTP Inputs */}
                    <motion.div
                      className="flex gap-2 justify-center mb-6"
                      variants={error ? shakeVariants : {}}
                      animate={error ? "shake" : ""}
                    >
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            otpRefs.current[i] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          onPaste={i === 0 ? handleOtpPaste : undefined}
                          disabled={loading}
                          className={`w-12 h-14 text-center text-xl font-bold rounded-lg border transition-all duration-200 focus:outline-none ${
                            digit
                              ? "bg-bg-primary border-brand-red text-brand-red shadow-[0_0_10px_rgba(255,26,26,0.15)]"
                              : "bg-bg-primary border-border-subtle text-text-primary"
                          } focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 disabled:opacity-50`}
                          aria-label={`Digit ${i + 1}`}
                        />
                      ))}
                    </motion.div>

                    {/* Loading state */}
                    {loading && (
                      <div className="flex items-center justify-center gap-2 text-text-secondary text-sm mb-4">
                        <Loader2 size={14} className="animate-spin" />
                        Verifying...
                      </div>
                    )}

                    {/* Resend */}
                    <div className="text-center">
                      <p className="text-text-tertiary text-xs mb-1">
                        Didn&apos;t receive the code?
                      </p>
                      {resendCooldown > 0 ? (
                        <p className="text-text-secondary text-sm">
                          Resend in{" "}
                          <span className="text-text-primary font-mono">
                            {resendCooldown}s
                          </span>
                        </p>
                      ) : (
                        <button
                          onClick={handleResendOTP}
                          disabled={loading}
                          className="text-brand-red text-sm font-medium hover:text-brand-red-dark transition-colors disabled:opacity-50"
                        >
                          Resend Code
                        </button>
                      )}
                    </div>
                  </>
                )}

                {otpVerified && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="flex justify-center py-6"
                  >
                    <div className="w-16 h-16 rounded-full bg-success/10 border-2 border-success flex items-center justify-center">
                      <Check size={32} className="text-success" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ——— STEP 4: Password ——— */}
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
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center">
                    <Lock size={16} className="text-brand-red" />
                  </div>
                  <h2 className="font-display text-xl">SET YOUR PASSWORD</h2>
                </div>
                <p className="text-text-secondary text-sm mb-6 ml-[42px]">
                  Almost there — secure your account
                </p>

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <ErrorDisplay error={error} />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-primary">
                      Password
                    </label>
                    <input
                      ref={passwordRef}
                      type="password"
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError(null);
                      }}
                      className="w-full h-12 px-4 bg-bg-primary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-tertiary transition-colors duration-200 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-primary">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError(null);
                      }}
                      className="w-full h-12 px-4 bg-bg-primary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-tertiary transition-colors duration-200 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30"
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>

                  {/* Password strength hint */}
                  {password && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex items-center gap-2 text-xs"
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${password.length >= 6 ? "bg-success" : "bg-text-tertiary"}`}
                      />
                      <span
                        className={
                          password.length >= 6
                            ? "text-success"
                            : "text-text-tertiary"
                        }
                      >
                        {password.length >= 6
                          ? "6+ characters ✓"
                          : `${password.length}/6 characters`}
                      </span>
                      {password && confirmPassword && (
                        <>
                          <div
                            className={`w-1.5 h-1.5 rounded-full ml-2 ${password === confirmPassword ? "bg-success" : "bg-text-tertiary"}`}
                          />
                          <span
                            className={
                              password === confirmPassword
                                ? "text-success"
                                : "text-text-tertiary"
                            }
                          >
                            {password === confirmPassword
                              ? "Passwords match ✓"
                              : "Passwords don't match"}
                          </span>
                        </>
                      )}
                    </motion.div>
                  )}

                  <SubmitButton loading={loading}>
                    {loading ? "CREATING ACCOUNT..." : "JOIN THE CLUB"}
                  </SubmitButton>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer link */}
        <motion.p
          className="text-center text-sm text-text-secondary mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-brand-red hover:text-brand-red-dark transition-colors"
          >
            Login
          </Link>
        </motion.p>
      </div>
    </div>
  );
}

// ——— Sub-components ———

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

function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full h-12 px-6 inline-flex items-center justify-center font-display tracking-wider text-base font-semibold rounded-lg transition-all duration-200 press-scale bg-brand-red text-white hover:bg-brand-red-dark hover:shadow-[0_0_20px_rgba(255,26,26,0.3)] focus:outline-none focus:ring-2 focus:ring-brand-red/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group"
    >
      {loading && <Loader2 size={16} className="animate-spin mr-2" />}
      {children}
    </button>
  );
}
