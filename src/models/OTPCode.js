import mongoose, { Schema } from "mongoose";

const OTPCodeSchema = new Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL — auto-deletes when expired
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.OTPCode ||
  mongoose.model("OTPCode", OTPCodeSchema);
