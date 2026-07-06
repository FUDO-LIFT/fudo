import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Event from "@/models/Event";
import Registration from "@/models/Registration";
import Profile from "@/models/Profile";

// GET /api/admin/dashboard — returns dashboard stats
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    // Parallel queries for speed
    const [
      totalEvents,
      upcomingEvents,
      totalRegistrations,
      pendingRegistrations,
      totalMembers,
      recentRegistrations,
      nextEvent,
    ] = await Promise.all([
      Event.countDocuments({}),
      Event.countDocuments({ status: "upcoming", archivedAt: null }),
      Registration.countDocuments({}),
      Registration.countDocuments({ status: "pending" }),
      Profile.countDocuments({ role: "user" }),
      Registration.find({ status: "pending" })
        .sort({ registeredAt: -1 })
        .limit(10)
        .lean(),
      Event.findOne({ status: "upcoming", archivedAt: null })
        .sort({ eventDate: 1 })
        .lean(),
    ]);

    // Calculate check-in rate for the last 5 past sessions
    const last5Events = await Event.find({
      status: { $ne: "draft" },
      $or: [
        { eventDate: { $lte: new Date() } },
        { status: "completed" },
      ],
      archivedAt: null,
    })
      .sort({ eventDate: -1 })
      .limit(5)
      .select("_id")
      .lean();

    const last5EventIds = last5Events.map((e) => e._id);
    let checkInRate = 0;
    if (last5EventIds.length > 0) {
      const [totalConfirmed, totalCheckedIn] = await Promise.all([
        Registration.countDocuments({
          eventId: { $in: last5EventIds },
          status: "confirmed",
        }),
        Registration.countDocuments({
          eventId: { $in: last5EventIds },
          status: "confirmed",
          checkedIn: true,
        }),
      ]);
      checkInRate = totalConfirmed > 0 ? Math.round((totalCheckedIn / totalConfirmed) * 100) : 0;
    }

    // Enrich pending registrations with profile + event data
    const userIds = recentRegistrations.map((r) => r.userId);
    const eventIds = recentRegistrations.map((r) => r.eventId);

    const [profiles, events] = await Promise.all([
      Profile.find({ userId: { $in: userIds } }).lean(),
      Event.find({ _id: { $in: eventIds } })
        .select("title")
        .lean(),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const eventMap = new Map(events.map((e) => [e._id.toString(), e]));

    const enrichedPending = recentRegistrations.map((r) => {
      const profile = profileMap.get(r.userId.toString());
      const event = eventMap.get(r.eventId.toString());
      return {
        id: r._id.toString(),
        status: r.status,
        registered_at: r.registeredAt,
        profiles: profile
          ? {
              id: profile._id.toString(),
              full_name: profile.fullName,
              instagram_handle: profile.instagramHandle,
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

    return NextResponse.json({
      stats: {
        totalEvents,
        upcomingEvents,
        totalRegistrations,
        pendingRegistrations,
        totalMembers,
        checkInRate,
      },
      pendingApprovals: enrichedPending,
      nextEvent: nextEvent
        ? {
            id: nextEvent._id.toString(),
            title: nextEvent.title,
            event_date: nextEvent.eventDate,
            start_time: nextEvent.startTime,
            location_name: nextEvent.locationName,
          }
        : null,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch dashboard data" },
      { status: 500 },
    );
  }
}
