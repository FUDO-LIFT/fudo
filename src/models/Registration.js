import mongoose, { Schema } from "mongoose";

const RegistrationSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  status: {
    type: String,
    enum: ["pending", "confirmed", "rejected", "waitlisted", "cancelled"],
    default: "pending",
  },
  checkedIn: { type: Boolean, default: false },
  checkedInAt: { type: Date, default: null },
  reviewedAt: { type: Date, default: null },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  rejectionReason: { type: String, default: null },
  registeredAt: { type: Date, default: Date.now },
});

// One registration per user per event
RegistrationSchema.index({ eventId: 1, userId: 1 }, { unique: true });
RegistrationSchema.index({ status: 1 });
RegistrationSchema.index({ eventId: 1, status: 1 });
RegistrationSchema.index({ userId: 1 });

export default mongoose.models.Registration ||
  mongoose.model("Registration", RegistrationSchema);
