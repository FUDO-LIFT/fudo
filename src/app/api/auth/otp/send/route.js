import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import OTPCode from "@/models/OTPCode";
import User from "@/models/User";
import { sendOTPEmail } from "@/lib/mail";

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request) {
  try {
    const { email, fullName } = await request.json();

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Email and name are required" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    await connectToDatabase();

    // Check if email is already registered
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    // Rate limit: max 3 OTPs per email per 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentCount = await OTPCode.countDocuments({
      email: normalizedEmail,
      createdAt: { $gte: tenMinutesAgo },
    });

    if (recentCount >= 3) {
      return NextResponse.json(
        {
          error: "Too many attempts. Please wait a few minutes and try again.",
        },
        { status: 429 },
      );
    }

    // Delete any existing OTPs for this email
    await OTPCode.deleteMany({ email: normalizedEmail });

    // Generate and store new OTP
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OTPCode.create({
      email: normalizedEmail,
      code,
      expiresAt,
      attempts: 0,
    });

    // Send email via Resend
    await sendOTPEmail(normalizedEmail, code, fullName);

    return NextResponse.json({
      success: true,
      message: "Verification code sent",
    });
  } catch (error) {
    console.error("OTP send error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send verification code" },
      { status: 500 },
    );
  }
}
