import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";

import { connectToDatabase } from "@/lib/mongodb/mongoose";
import Profile from "@/models/Profile";
import Registration from "@/models/Registration";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();

    const profiles = await Profile.find({ role: "user" })
      .sort({ fullName: 1 })
      .lean();

    // Get registration counts for each user
    const userIds = profiles.map((p) => p.userId);
    const [regCounts, users] = await Promise.all([
      Registration.aggregate([
        {
          $match: {
            userId: { $in: userIds },
            status: { $in: ["confirmed", "pending"] },
          },
        },
        { $group: { _id: "$userId", count: { $sum: 1 } } },
      ]),
      User.find({ _id: { $in: userIds } }).select("email").lean()
    ]);

    const countMap = new Map(regCounts.map((r) => [r._id.toString(), r.count]));
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const members = profiles.map((p) => ({
      id: p._id.toString(),
      user_id: p.userId.toString(),
      full_name: p.fullName,
      phone: p.phone,
      instagram_handle: p.instagramHandle,
      experience_level: p.experienceLevel,
      emergency_contact: p.emergencyContact,
      email: userMap.get(p.userId.toString())?.email || null,
      role: p.role,
      created_at: p.createdAt,
      attendanceCount: countMap.get(p.userId.toString()) || 0,
    }));

    return NextResponse.json(members);
  } catch (error) {
    console.error("Admin members error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch members" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    await connectToDatabase();

    // Verify the profile exists and that we aren't deleting an admin
    const profile = await Profile.findOne({ userId });
    if (!profile) {
      return NextResponse.json({ error: "Member profile not found" }, { status: 404 });
    }

    if (profile.role === "admin") {
      return NextResponse.json(
        { error: "Cannot delete an admin account" },
        { status: 400 }
      );
    }

    // Clean up all user references in the database
    await Promise.all([
      Registration.deleteMany({ userId }),
      Profile.deleteOne({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    return NextResponse.json({ success: true, message: "Member deleted successfully" });
  } catch (error) {
    console.error("Admin delete member error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete member" },
      { status: 500 }
    );
  }
}
