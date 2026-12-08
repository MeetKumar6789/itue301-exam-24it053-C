import mongoose from "mongoose";
import {
  APPOINTMENT_STATUSES,
  TIME_SLOTS,
  VISIT_TYPES,
} from "../utils/appointmentConstants.js";

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    date: { type: String, required: true },
    timeSlot: { type: String, enum: TIME_SLOTS, required: true },
    visitType: { type: String, enum: VISIT_TYPES, required: true },
    fee: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: "booked",
      required: true,
    },
    slotKey: { type: String, unique: true, sparse: true, select: false },
  },
  { timestamps: true },
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
