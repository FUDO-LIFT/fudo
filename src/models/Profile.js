import mongoose, { Schema } from "mongoose";

const ProfileSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, default: null },
  instagramHandle: { type: String, default: null },
  emergencyContact: { type: String, default: null },
  experienceLevel: {
    type: String,
    enum: ["beginner", "intermediate", "advanced"],
    default: "beginner",
  },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  qrToken: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProfileSchema.pre("save", function () {
  this.updatedAt = new Date();
});

ProfileSchema.index({ userId: 1 });

export default mongoose.models.Profile ||
  mongoose.model("Profile", ProfileSchema);
