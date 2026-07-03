import HeroSection from "@/components/home/HeroSection";
import Marquee from "@/components/home/Marquee";
import UpcomingPreview from "@/components/home/UpcomingPreview";
import PhilosophySection from "@/components/home/PhilosophySection";
import StatsStrip from "@/components/home/StatsStrip";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Event from "@/models/Event";
import Registration from "@/models/Registration";

export default async function Home() {
  await connectToDatabase();
  // Fetch top 3 upcoming events efficiently on the server
  const events = await Event.find({ status: "upcoming" })
    .sort({ eventDate: 1 })
    .limit(3)
    .select(
      "title slug eventDate startTime locationName workoutType maxParticipants bannerUrl status",
    )
    .lean();

  // Get registration counts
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

  // Map to snake_case for frontend compatibility
  const upcomingEvents = events.map((e) => ({
    id: e._id.toString(),
    title: e.title,
    slug: e.slug,
    event_date: e.eventDate?.toISOString?.() || e.eventDate,
    start_time: e.startTime,
    location_name: e.locationName,
    workout_type: e.workoutType,
    max_participants: e.maxParticipants,
    banner_url: e.bannerUrl,
    status: e.status,
    registration_count: countMap.get(e._id.toString()) || 0,
  }));

  return (
    <>
      <HeroSection upcomingEvents={upcomingEvents} />
      <Marquee />
      <PhilosophySection />
      <StatsStrip />
      <UpcomingPreview initialEvents={upcomingEvents || []} />
    </>
  );
}
