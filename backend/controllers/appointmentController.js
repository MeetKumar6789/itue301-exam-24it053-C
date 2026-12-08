import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateAppointmentNumber } from "../utils/appointmentNumber.js";
import { httpError } from "../utils/httpError.js";
import { NEXT_APPOINTMENT_STATUS } from "../utils/appointmentConstants.js";

function toAppointmentResponse(appointment) {
  const doctor = appointment.doctorId;
  return {
    _id: appointment._id,
    appointmentNo: appointment.appointmentNo,
    doctorId: doctor
      ? { _id: doctor._id, name: doctor.name }
      : null,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
    visitType: appointment.visitType,
    fee: appointment.fee,
    status: appointment.status,
  };
}

function slotKeyFor(doctorId, date, timeSlot) {
  return `${doctorId}:${date}:${timeSlot}`;
}

// Books an available doctor and reserves the requested slot.
export const bookAppointment = asyncHandler(async (request, response) => {
  const { doctorId, date, timeSlot, visitType } = request.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw httpError(404, "Doctor not found");
  }
  if (!doctor.isAvailable) {
    throw httpError(400, "Doctor is not available");
  }

  const slotKey = slotKeyFor(doctorId, date, timeSlot);
  const existingAppointment = await Appointment.exists({ slotKey });
  if (existingAppointment) {
    throw httpError(409, "This slot is already booked");
  }

  const fee =
    visitType === "video"
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

  let appointment;
  try {
    appointment = await Appointment.create({
      appointmentNo: generateAppointmentNumber(),
      patientId: request.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
      slotKey,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.slotKey) {
      throw httpError(409, "This slot is already booked");
    }
    throw error;
  }

  await appointment.populate("doctorId", "name");
  response.status(201).json(toAppointmentResponse(appointment));
});

// Returns only appointments belonging to the authenticated patient.
export const listMyAppointments = asyncHandler(async (request, response) => {
  const appointments = await Appointment.find({ patientId: request.user.id })
    .sort({ date: 1, timeSlot: 1 })
    .populate("doctorId", "name");

  response.status(200).json(appointments.map(toAppointmentResponse));
});

// Cancels an appointment only when the authenticated patient owns it.
export const cancelAppointment = asyncHandler(async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw httpError(400, "Invalid appointment id");
  }

  const appointment = await Appointment.findById(request.params.id);
  if (!appointment) {
    throw httpError(404, "Appointment not found");
  }
  if (appointment.patientId.toString() !== request.user.id) {
    throw httpError(403, "You cannot cancel another patient's appointment");
  }
  if (appointment.status !== "booked") {
    throw httpError(400, "Only booked appointments can be cancelled");
  }

  const updatedAppointment = await Appointment.findByIdAndUpdate(
    appointment._id,
    {
      $set: { status: "cancelled" },
      $unset: { slotKey: 1 },
    },
    { new: true, runValidators: true },
  ).populate("doctorId", "name");

  response.status(200).json(toAppointmentResponse(updatedAppointment));
});

// Advances an appointment by exactly one allowed workflow status.
export const advanceAppointmentStatus = asyncHandler(
  async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw httpError(400, "Invalid appointment id");
    }

    const appointment = await Appointment.findById(request.params.id);
    if (!appointment) {
      throw httpError(404, "Appointment not found");
    }

    const nextStatus = NEXT_APPOINTMENT_STATUS[appointment.status];
    if (!nextStatus) {
      throw httpError(400, "This appointment has no further status");
    }
    if (request.body?.status && request.body.status !== nextStatus) {
      throw httpError(400, `The next status must be ${nextStatus}`);
    }

    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate("doctorId", "name");

    response.status(200).json(toAppointmentResponse(appointment));
  },
);
