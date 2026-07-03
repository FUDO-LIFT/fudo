import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please add your MongoDB URI to .env.local");
}

// Global cache to prevent multiple connections during hot-reload
const globalWithMongoose = global;

const cached = globalWithMongoose.mongoose || { conn: null, promise: null };

if (!globalWithMongoose.mongoose) {
  globalWithMongoose.mongoose = cached;
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then((m) => m);
  }

  cached.conn = await cached.promise;

  // Auto-seed admin if not already done in this process
  if (!globalWithMongoose.adminSeeded) {
    try {
      const adminEmail = "fudoliftingclub@gmail.com";
      const User = mongoose.models.User || (await import("@/models/User")).default;
      const Profile = mongoose.models.Profile || (await import("@/models/Profile")).default;
      const bcrypt = await import("bcryptjs");

      const existingUser = await User.findOne({ email: adminEmail });
      if (!existingUser) {
        console.log("Seeding default admin user...");
        const passwordHash = await bcrypt.hash("Fudo@2026", 10);

        const newUser = await User.create({
          email: adminEmail,
          passwordHash,
          fullName: "FUDO Lifting Club",
          emailVerified: true,
        });

        await Profile.create({
          userId: newUser._id,
          fullName: "FUDO Lifting Club",
          role: "admin",
          experienceLevel: "advanced",
        });
        console.log("Default admin user seeded successfully!");
      } else {
        // Ensure they have the admin profile and correct role
        const existingProfile = await Profile.findOne({ userId: existingUser._id });
        if (!existingProfile) {
          await Profile.create({
            userId: existingUser._id,
            fullName: existingUser.fullName || "FUDO Lifting Club",
            role: "admin",
            experienceLevel: "advanced",
          });
        } else if (existingProfile.role !== "admin") {
          existingProfile.role = "admin";
          await existingProfile.save();
        }
      }
      globalWithMongoose.adminSeeded = true;
    } catch (err) {
      console.error("Error auto-seeding admin user:", err);
    }
  }

  return cached.conn;
}
