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
