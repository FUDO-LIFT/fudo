import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import OTPCode from "@/models/OTPCode";

export async function POST(request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and code are required" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    await connectToDatabase();

    // Find the most recent OTP for this email
    const otpRecord = await OTPCode.findOne({
      email: normalizedEmail,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return NextResponse.json(
        { error: "No verification code found. Please request a new one." },
        { status: 404 },
      );
    }

    // Check if expired
    if (new Date() > otpRecord.expiresAt) {
      await OTPCode.deleteMany({ email: normalizedEmail });
      return NextResponse.json(
        { error: "Code has expired. Please request a new one." },
        { status: 410 },
      );
    }

    // Check max attempts (5)
    if (otpRecord.attempts >= 5) {
      await OTPCode.deleteMany({ email: normalizedEmail });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new code." },
        { status: 429 },
      );
    }

    // Check the code
    if (otpRecord.code !== code.trim()) {
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remaining = 5 - otpRecord.attempts;
      return NextResponse.json(
        {
          error: `Incorrect code. ${remaining} attempt${remaining !== 1 ? "s" : ""} remaining.`,
        },
        { status: 400 },
      );
    }

    // OTP is valid — delete all OTPs for this email
    await OTPCode.deleteMany({ email: normalizedEmail });

    return NextResponse.json({
      verified: true,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("OTP verify error:", error);
    return NextResponse.json(
      { error: error.message || "Verification failed" },
      { status: 500 },
    );
  }
}
