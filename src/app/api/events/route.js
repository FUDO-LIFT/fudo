import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Event from "@/models/Event";
import Registration from "@/models/Registration";

export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (slug) {
      const event = await Event.findOne({ slug }).lean();
      if (!event) {
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }

      // Get registration count for this event
      const regCount = await Registration.countDocuments({
        eventId: event._id,
        status: { $in: ["confirmed", "pending", "waitlisted"] },
      });

      return NextResponse.json({
        ...mapEvent(event),
        registration_count: regCount,
      });
    }

    const events = await Event.find().sort({ eventDate: 1 }).lean();

    // Get registration counts for all events in one query
    const eventIds = events.map((e) => e._id);
    const regCounts = await Registration.aggregate([
      {
        $match: {
          eventId: { $in: eventIds },
          status: { $in: ["confirmed", "pending", "waitlisted"] },
        },
      },
      { $group: { _id: "$eventId", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(regCounts.map((r) => [r._id.toString(), r.count]));

    return NextResponse.json(
      events.map((e) => ({
        ...mapEvent(e),
        registration_count: countMap.get(e._id.toString()) || 0,
      })),
    );
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch events" },
      { status: 500 },
    );
  }
}

// Map MongoDB camelCase fields to snake_case for frontend compatibility
function mapEvent(event) {
  return {
    id: event._id.toString(),
    title: event.title,
    slug: event.slug,
    description: event.description,
    short_description: event.shortDescription,
    banner_url: event.bannerUrl,
    event_date: event.eventDate?.toISOString?.() || event.eventDate,
    start_time: event.startTime,
    end_time: event.endTime,
    location_name: event.locationName,
    location_url: event.locationUrl,
    apple_location_url: event.appleLocationUrl,
    workout_type: event.workoutType,
    difficulty: event.difficulty,
    max_participants: event.maxParticipants,
    requires_approval: event.requiresApproval,
    archived_at: event.archivedAt?.toISOString?.() || event.archivedAt,
    event_type: event.eventType,
    price: event.price,
    currency: event.currency,
    registration_open: event.registrationOpen,
    status: event.status,
    created_by: event.createdBy?.toString() || null,
    created_at: event.createdAt?.toISOString?.() || event.createdAt,
    updated_at: event.updatedAt?.toISOString?.() || event.updatedAt,
  };
}
