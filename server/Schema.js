import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  usertype: { type: String, required: true },
  password: { type: String, required: true }
});

const photographerSchema = new mongoose.Schema({
  photographerName: { type: String },
  userId: { type: String, unique: true },
  studio: { type: String },
  address: { type: String },
  fee: { type: Number },
  experience: { type: Number },
  cameraname: { type: String },
  availableFrom: { type: String },
  availableTo: { type: String },
  approval: { type: String, default: "pending" },
  minBookingHours: { type: Number, default: 1 }
});

const bookingSchema = new mongoose.Schema({
  userId: String,
  userName: String,
  photographerId: String,
  photographerName: String,
  studio: String,
  address: String,
  fee: Number,
  cameraname: String,
  date: String,
  time: String,
  duration: Number,
  durationType: String,
  endDateTime: Date,
  status: { type: String, default: "Accepted" }
});

export const User = mongoose.model("users", userSchema);
export const PhotographerModel = mongoose.model("photographers", photographerSchema);
export const Bookings = mongoose.model("bookings", bookingSchema);
