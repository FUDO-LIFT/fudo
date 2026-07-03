import mongoose, { Schema } from "mongoose";

const EventSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: null },
  shortDescription: { type: String, default: null },
  bannerUrl: { type: String, default: null },
  eventDate: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, default: null },
  locationName: { type: String, required: true },
  locationUrl: { type: String, default: null },
  appleLocationUrl: { type: String, default: null },
  workoutType: {
    type: String,
    enum: [
      "open_gym",
      "strength",
      "powerlifting",
      "olympic_lifting",
      "hypertrophy",
      "conditioning",
      "workshop",
      "competition",
      "community_meetup",
    ],
    default: "strength",
  },
  difficulty: {
    type: String,
    enum: ["beginner", "intermediate", "advanced", "all_levels"],
    default: "all_levels",
  },
  maxParticipants: { type: Number, default: null },
  requiresApproval: { type: Boolean, default: true },
  archivedAt: { type: Date, default: null },
  eventType: { type: String, enum: ["free", "paid"], default: "free" },
  price: { type: Number, default: 0 },
  currency: { type: String, default: "INR" },
  registrationOpen: { type: Boolean, default: true },
  publishedEmailSent: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ["draft", "upcoming", "live", "completed", "cancelled"],
    default: "upcoming",
  },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

EventSchema.index({ status: 1, eventDate: 1 });
EventSchema.index({ archivedAt: 1 });
EventSchema.index({ slug: 1 });

EventSchema.pre("save", function () {
  this.updatedAt = new Date();
});

export default mongoose.models.Event || mongoose.model("Event", EventSchema);
