import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import User from "@/models/User";
import Profile from "@/models/Profile";

export async function POST(request) {
  try {
    const { email, password, fullName } = await request.json();

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: "Email, password, and name are required" },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user — email is verified since they passed OTP
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      emailVerified: true,
    });

    // Create profile
    await Profile.create({
      userId: user._id,
      fullName,
      phone: null,
      instagramHandle: null,
      emergencyContact: null,
      experienceLevel: "beginner",
      role: "user",
      qrToken: crypto.randomUUID(),
    });

    return NextResponse.json({ success: true, userId: user._id.toString() });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: error.message || "Signup failed" },
      { status: 500 },
    );
  }
}
