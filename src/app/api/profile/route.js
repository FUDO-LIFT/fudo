import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Profile from "@/models/Profile";
import Registration from "@/models/Registration";
import Event from "@/models/Event";
import mongoose from "mongoose";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const userId = new mongoose.Types.ObjectId(session.user.id);

    // Get profile
    const profile = await Profile.findOne({ userId }).lean();
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get registrations with event details
    const registrations = await Registration.find({ userId })
      .sort({ registeredAt: -1 })
      .lean();

    // Fetch event details for each registration
    const eventIds = registrations.map((r) => r.eventId);
    const events = await Event.find({ _id: { $in: eventIds } })
      .select(
        "title slug eventDate startTime endTime locationName workoutType difficulty",
      )
      .lean();

    const eventMap = new Map(events.map((e) => [e._id.toString(), e]));

    const enrichedRegistrations = registrations.map((r) => {
      const event = eventMap.get(r.eventId.toString());
      return {
        id: r._id.toString(),
        status: r.status,
        checked_in: r.checkedIn,
        registered_at: r.registeredAt,
        events: event
          ? {
              title: event.title,
              slug: event.slug,
              event_date: event.eventDate?.toISOString?.() || event.eventDate,
              start_time: event.startTime,
              end_time: event.endTime,
              location_name: event.locationName,
              workout_type: event.workoutType,
              difficulty: event.difficulty,
            }
          : null,
      };
    });

    return NextResponse.json({
      profile: {
        id: profile._id.toString(),
        full_name: profile.fullName,
        phone: profile.phone,
        instagram_handle: profile.instagramHandle,
        emergency_contact: profile.emergencyContact,
        experience_level: profile.experienceLevel,
        role: profile.role,
        created_at: profile.createdAt?.toISOString?.() || profile.createdAt,
        updated_at: profile.updatedAt?.toISOString?.() || profile.updatedAt,
      },
      registrations: enrichedRegistrations,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const userId = new mongoose.Types.ObjectId(session.user.id);
    const body = await request.json();

    const result = await Profile.updateOne(
      { userId },
      {
        $set: {
          fullName: body.full_name,
          phone: body.phone || null,
          instagramHandle: body.instagram_handle || null,
          emergencyContact: body.emergency_contact || null,
          experienceLevel: body.experience_level || "beginner",
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update profile" },
      { status: 500 },
    );
  }
}
