import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Registration from "@/models/Registration";
import Profile from "@/models/Profile";
import User from "@/models/User";
import mongoose from "mongoose";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    const { eventId, qrToken } = await request.json();

    if (!eventId || !qrToken) {
      return NextResponse.json(
        { error: "Event ID and QR Token are required" },
        { status: 400 }
      );
    }

    // 1. Find profile by qrToken, or search by fallback (userId or email)
    const cleanToken = qrToken.trim();
    let profile = await Profile.findOne({ qrToken: cleanToken }).lean();

    if (!profile) {
      // Fallback 1: check if scanned text is a valid MongoDB user ID
      if (mongoose.Types.ObjectId.isValid(cleanToken)) {
        profile = await Profile.findOne({ userId: new mongoose.Types.ObjectId(cleanToken) }).lean();
      }

      // Fallback 2: check if scanned text is an email address
      if (!profile && cleanToken.includes("@")) {
        const userDoc = await User.findOne({ email: cleanToken.toLowerCase() });
        if (userDoc) {
          profile = await Profile.findOne({ userId: userDoc._id }).lean();
        }
      }
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Invalid QR Code. No member profile matches this check-in pass." },
        { status: 404 }
      );
    }

    // 2. Find registration for this event and user
    const registration = await Registration.findOne({
      eventId: new mongoose.Types.ObjectId(eventId),
      userId: profile.userId,
    });

    if (!registration) {
      return NextResponse.json(
        { error: `${profile.fullName} is not registered for this event.` },
        { status: 404 }
      );
    }

    if (registration.status !== "confirmed") {
      return NextResponse.json(
        { error: `Registration status for ${profile.fullName} is "${registration.status}". A confirmed registration is required for check-in.` },
        { status: 400 }
      );
    }

    // 3. Mark check-in
    let alreadyCheckedIn = false;
    if (registration.checkedIn) {
      alreadyCheckedIn = true;
    } else {
      registration.checkedIn = true;
      registration.checkedInAt = new Date();
      await registration.save();
    }

    return NextResponse.json({
      success: true,
      alreadyCheckedIn,
      fullName: profile.fullName,
      instagramHandle: profile.instagramHandle,
      checkedInAt: registration.checkedInAt,
      message: alreadyCheckedIn 
        ? `${profile.fullName} is already checked in.` 
        : `Successfully checked in ${profile.fullName}!`,
    });
  } catch (error) {
    console.error("QR check-in error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process QR check-in" },
      { status: 500 }
    );
  }
}
