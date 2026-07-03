import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Registration from "@/models/Registration";
import Profile from "@/models/Profile";
import Event from "@/models/Event";
import User from "@/models/User";
import mongoose from "mongoose";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");

    const query = {};
    if (eventId) {
      query.eventId = new mongoose.Types.ObjectId(eventId);
    }

    const registrations = await Registration.find(query)
      .sort({ registeredAt: -1 })
      .lean();

    // Enrich with profile + event + user email data
    const userIds = registrations.map((r) => r.userId);
    const eventIds = registrations.map((r) => r.eventId);

    const [profiles, events, users] = await Promise.all([
      Profile.find({ userId: { $in: userIds } }).lean(),
      Event.find({ _id: { $in: eventIds } })
        .select("title")
        .lean(),
      User.find({ _id: { $in: userIds } })
        .select("email")
        .lean(),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const eventMap = new Map(events.map((e) => [e._id.toString(), e]));
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const enriched = registrations.map((r) => {
      const profile = profileMap.get(r.userId.toString());
      const event = eventMap.get(r.eventId.toString());
      const user = userMap.get(r.userId.toString());
      return {
        id: r._id.toString(),
        event_id: r.eventId.toString(),
        user_id: r.userId.toString(),
        status: r.status,
        checked_in: r.checkedIn,
        checked_in_at: r.checkedInAt,
        reviewed_at: r.reviewedAt,
        registered_at: r.registeredAt,
        profiles: profile
          ? {
              id: profile._id.toString(),
              full_name: profile.fullName,
              instagram_handle: profile.instagramHandle,
              phone: profile.phone,
              email: user?.email || null,
              emergency_contact: profile.emergencyContact || null,
              experience_level: profile.experienceLevel || "beginner",
            }
          : null,
        events: event
          ? {
              id: event._id.toString(),
              title: event.title,
            }
          : null,
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    console.error("Admin registrations error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch registrations" },
      { status: 500 },
    );
  }
}
