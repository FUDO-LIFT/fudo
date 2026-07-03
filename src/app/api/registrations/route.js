import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Registration from "@/models/Registration";
import mongoose from "mongoose";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");

    await connectToDatabase();

    const userId = new mongoose.Types.ObjectId(session.user.id);

    if (eventId) {
      // Check specific registration
      const registration = await Registration.findOne({
        eventId: new mongoose.Types.ObjectId(eventId),
        userId,
      }).lean();

      return NextResponse.json(
        registration ? mapRegistration(registration) : null,
      );
    }

    return NextResponse.json({ error: "eventId required" }, { status: 400 });
  } catch (error) {
    console.error("Error fetching registration:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch registration" },
      { status: 500 },
    );
  }
}

function mapRegistration(reg) {
  return {
    id: reg._id.toString(),
    event_id: reg.eventId.toString(),
    user_id: reg.userId.toString(),
    status: reg.status,
    checked_in: reg.checkedIn,
    checked_in_at: reg.checkedInAt,
    reviewed_at: reg.reviewedAt,
    reviewed_by: reg.reviewedBy?.toString() || null,
    rejection_reason: reg.rejectionReason,
    registered_at: reg.registeredAt,
  };
}
