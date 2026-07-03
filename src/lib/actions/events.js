"use server";

import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/utils";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import { getCurrentUser } from "@/lib/auth/helpers";
import Event from "@/models/Event";
import mongoose from "mongoose";

export async function createEvent(data) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized: No user session" };

    const slug = generateSlug(data.title);

    // Sanitize data (convert empty strings to null for optional fields)
    const sanitizedData = {
      title: data.title,
      slug,
      description: data.description || null,
      shortDescription: data.short_description || null,
      bannerUrl: data.banner_url || null,
      eventDate: new Date(data.event_date),
      startTime: data.start_time,
      endTime: data.end_time || null,
      locationName: data.location_name,
      locationUrl: data.location_url || null,
      appleLocationUrl: data.apple_location_url || null,
      workoutType: data.workout_type,
      difficulty: data.difficulty,
      maxParticipants: data.max_participants,
      requiresApproval: data.requires_approval,
      status: data.status,
      createdBy: new mongoose.Types.ObjectId(user.id),
    };

    await Event.create(sanitizedData);
    revalidatePath("/admin/events");
    revalidatePath("/events");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error("Unexpected error in createEvent:", err);
    return { error: err.message || "An unexpected error occurred" };
  }
}

export async function updateEvent(id, data) {
  await connectToDatabase();
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  // Map snake_case form data to camelCase model fields
  const updateData = {};
  if ("title" in data) updateData.title = data.title;
  if ("description" in data) updateData.description = data.description || null;
  if ("short_description" in data)
    updateData.shortDescription = data.short_description || null;
  if ("banner_url" in data) updateData.bannerUrl = data.banner_url || null;
  if ("event_date" in data)
    updateData.eventDate = data.event_date
      ? new Date(data.event_date)
      : undefined;
  if ("start_time" in data) updateData.startTime = data.start_time;
  if ("end_time" in data) updateData.endTime = data.end_time || null;
  if ("location_name" in data) updateData.locationName = data.location_name;
  if ("location_url" in data)
    updateData.locationUrl = data.location_url || null;
  if ("apple_location_url" in data)
    updateData.appleLocationUrl = data.apple_location_url || null;
  if ("workout_type" in data) updateData.workoutType = data.workout_type;
  if ("difficulty" in data) updateData.difficulty = data.difficulty;
  if ("max_participants" in data)
    updateData.maxParticipants = data.max_participants;
  if ("requires_approval" in data)
    updateData.requiresApproval = data.requires_approval;
  if ("status" in data) updateData.status = data.status;
  updateData.updatedAt = new Date();

  const result = await Event.updateOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { $set: updateData },
  );

  if (result.matchedCount === 0) {
    throw new Error("Event not found");
  }
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${id}/edit`);
  revalidatePath("/events");
  revalidatePath("/");
}

export async function deleteEvent(id) {
  await connectToDatabase();
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const result = await Event.deleteOne({
    _id: new mongoose.Types.ObjectId(id),
  });
  if (result.deletedCount === 0) throw new Error("Event not found");
  revalidatePath("/admin/events");
  revalidatePath("/events");
}

export async function archiveEvent(id) {
  await connectToDatabase();
  await Event.updateOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { $set: { archivedAt: new Date() } },
  );
  revalidatePath("/admin/events");
}

export async function unarchiveEvent(id) {
  await connectToDatabase();
  await Event.updateOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { $set: { archivedAt: null } },
  );
  revalidatePath("/admin/events");
}
