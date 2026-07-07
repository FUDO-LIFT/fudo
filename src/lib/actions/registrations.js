"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb/mongoose";
import { getCurrentUser } from "@/lib/auth/helpers";
import Registration from "@/models/Registration";
import Profile from "@/models/Profile";
import Event from "@/models/Event";
import User from "@/models/User";
import { sendRegistrationConfirmationEmail } from "@/lib/mail";
import mongoose from "mongoose";
import crypto from "crypto";

// Helper function to send registration confirmation email
async function triggerConfirmationEmail(userId, eventId) {
  try {
    const userDoc = await User.findById(userId);
    if (!userDoc) return;

    let profileDoc = await Profile.findOne({ userId });
    if (!profileDoc) return;

    // Lazily generate qrToken if not present
    if (!profileDoc.qrToken) {
      profileDoc.qrToken = crypto.randomUUID();
      await profileDoc.save();
    }

    const eventDoc = await Event.findById(eventId);
    if (!eventDoc) return;

    // Format Event Date
    const dateStr = new Date(eventDoc.eventDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const timeStr = `${eventDoc.startTime} - ${eventDoc.endTime || ""}`;

    await sendRegistrationConfirmationEmail(
      userDoc.email,
      profileDoc.fullName || userDoc.fullName,
      eventDoc.title,
      dateStr,
      timeStr,
      eventDoc.locationName,
      profileDoc.qrToken,
      eventDoc.eventType === "paid"
    );
  } catch (err) {
    console.error("Failed to send registration confirmation email:", err);
  }
}

export async function approveRegistration(registrationId) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    const result = await Registration.updateOne(
      { _id: new mongoose.Types.ObjectId(registrationId) },
      {
        $set: {
          status: "confirmed",
          reviewedAt: new Date(),
          reviewedBy: new mongoose.Types.ObjectId(user.id),
        },
      },
    );

    if (result.matchedCount === 0) return { error: "Registration not found" };

    // Fetch registration details to send confirmation email
    const reg = await Registration.findById(registrationId);
    if (reg) {
      await triggerConfirmationEmail(reg.userId, reg.eventId);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    return { success: true };
  } catch (err) {
    return { error: err.message || "Unexpected error" };
  }
}

export async function rejectRegistration(registrationId, reason) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    const result = await Registration.updateOne(
      { _id: new mongoose.Types.ObjectId(registrationId) },
      {
        $set: {
          status: "rejected",
          reviewedAt: new Date(),
          reviewedBy: new mongoose.Types.ObjectId(user.id),
          rejectionReason: reason || null,
        },
      },
    );

    if (result.matchedCount === 0) return { error: "Registration not found" };
    revalidatePath("/admin");
    revalidatePath("/admin/events");
    return { success: true };
  } catch (err) {
    return { error: err.message || "Unexpected error" };
  }
}

export async function checkInRegistration(registrationId, checkedIn) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    const result = await Registration.updateOne(
      { _id: new mongoose.Types.ObjectId(registrationId) },
      {
        $set: {
          checkedIn,
          checkedInAt: checkedIn ? new Date() : null,
        },
      },
    );

    if (result.matchedCount === 0) return { error: "Registration not found" };
    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath(`/admin/events/checkin`);
    return { success: true };
  } catch (err) {
    return { error: err.message || "Unexpected error" };
  }
}

export async function registerForEvent(eventId, requiresApproval) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    const status = requiresApproval ? "pending" : "confirmed";

    const reg = await Registration.create({
      eventId: new mongoose.Types.ObjectId(eventId),
      userId: new mongoose.Types.ObjectId(user.id),
      status,
    });

    if (status === "confirmed") {
      await triggerConfirmationEmail(user.id, eventId);
    }

    revalidatePath(`/events`);
    revalidatePath("/profile");
    return { success: true };
  } catch (err) {
    console.error("Registration insertion error:", err);
    return { error: err.message || "Unexpected error" };
  }
}

export async function cancelRegistration(eventId) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    const result = await Registration.updateOne(
      {
        eventId: new mongoose.Types.ObjectId(eventId),
        userId: new mongoose.Types.ObjectId(user.id),
      },
      { $set: { status: "cancelled" } },
    );

    if (result.matchedCount === 0) return { error: "Registration not found" };
    revalidatePath(`/events`);
    revalidatePath("/profile");
    return { success: true };
  } catch (err) {
    return { error: err.message || "Unexpected error" };
  }
}

export async function deleteRegistration(registrationId) {
  try {
    await connectToDatabase();
    const user = await getCurrentUser();
    if (!user) return { error: "Unauthorized" };

    // Check if the current user is an admin
    const Profile = mongoose.models.Profile || (await import("@/models/Profile")).default;
    const profile = await Profile.findOne({ userId: new mongoose.Types.ObjectId(user.id) });
    if (!profile || profile.role !== "admin") {
      return { error: "Unauthorized: Admins only" };
    }

    const result = await Registration.deleteOne({
      _id: new mongoose.Types.ObjectId(registrationId),
    });

    if (result.deletedCount === 0) return { error: "Registration not found" };

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath(`/admin/events/checkin`);
    return { success: true };
  } catch (err) {
    return { error: err.message || "Unexpected error" };
  }
}
