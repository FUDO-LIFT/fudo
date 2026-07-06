"use server";

import { revalidatePath } from "next/cache";
import { generateSlug } from "@/lib/utils";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import { getCurrentUser } from "@/lib/auth/helpers";
import Event from "@/models/Event";
import mongoose from "mongoose";
import Profile from "@/models/Profile";
import User from "@/models/User";
import { sendNewEventNotificationEmail } from "@/lib/mail";
import { WORKOUT_TYPES, DIFFICULTY_LEVELS } from "@/lib/constants";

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
      publishedEmailSent: data.status === "upcoming",
      createdBy: new mongoose.Types.ObjectId(user.id),
    };

    const newEvent = await Event.create(sanitizedData);

    if (data.status === "upcoming") {
      await sendEventNotificationToAllUsers(newEvent);
    }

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

  const existingEvent = await Event.findById(id);
  if (!existingEvent) {
    throw new Error("Event not found");
  }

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

  const isTransitioningToPublished =
    data.status === "upcoming" &&
    !existingEvent.publishedEmailSent;

  if (isTransitioningToPublished) {
    updateData.publishedEmailSent = true;
  }
  updateData.updatedAt = new Date();

  const result = await Event.updateOne(
    { _id: new mongoose.Types.ObjectId(id) },
    { $set: updateData },
  );

  if (result.matchedCount === 0) {
    throw new Error("Event not found");
  }

  if (isTransitioningToPublished) {
    const updatedEventDoc = await Event.findById(id);
    if (updatedEventDoc) {
      await sendEventNotificationToAllUsers(updatedEventDoc);
    }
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

async function sendEventNotificationToAllUsers(eventDoc) {
  try {
    const dateStr = new Date(eventDoc.eventDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const timeStr = `${eventDoc.startTime} - ${eventDoc.endTime || ""}`;
    let baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL;
    if (!baseUrl && process.env.VERCEL_URL) {
      baseUrl = `https://${process.env.VERCEL_URL}`;
    }
    if (!baseUrl) {
      baseUrl = "https://fudo-ps0vtz7u0-fudo1.vercel.app";
    }
    baseUrl = baseUrl.replace(/\/$/, "");

    const eventUrl = `${baseUrl}/events/${eventDoc.slug}`;

    let absoluteBannerUrl = null;
    if (eventDoc.bannerUrl) {
      if (eventDoc.bannerUrl.startsWith("http://") || eventDoc.bannerUrl.startsWith("https://")) {
        absoluteBannerUrl = eventDoc.bannerUrl;
      } else {
        absoluteBannerUrl = `${baseUrl}${eventDoc.bannerUrl.startsWith("/") ? "" : "/"}${eventDoc.bannerUrl}`;
      }
    }

    // Get all registered users who are not admins
    const profiles = await Profile.find({ role: { $ne: "admin" } }).populate("userId");

    // Translate constants to labels
    const workoutTypeLabel = WORKOUT_TYPES[eventDoc.workoutType] || eventDoc.workoutType;
    const difficultyLabel = DIFFICULTY_LEVELS[eventDoc.difficulty] || eventDoc.difficulty;

    // Send emails in parallel
    const emailPromises = profiles.map(async (profile) => {
      if (profile.userId && profile.userId.email) {
        return sendNewEventNotificationEmail(
          profile.userId.email,
          profile.fullName || profile.userId.fullName || "Lifter",
          {
            eventTitle: eventDoc.title,
            eventDate: dateStr,
            eventTime: timeStr,
            locationName: eventDoc.locationName,
            locationUrl: eventDoc.locationUrl,
            workoutTypeLabel,
            difficultyLabel,
            maxParticipants: eventDoc.maxParticipants,
            eventType: eventDoc.eventType,
            price: eventDoc.price,
            currency: eventDoc.currency,
            description: eventDoc.description,
            bannerUrl: absoluteBannerUrl,
            eventUrl,
          }
        );
      }
    });

    await Promise.allSettled(emailPromises);
    console.log(`[SMTP] Dispatched event notification emails for event ID: ${eventDoc._id}`);
  } catch (error) {
    console.error("Error sending bulk event notification emails:", error);
  }
}
