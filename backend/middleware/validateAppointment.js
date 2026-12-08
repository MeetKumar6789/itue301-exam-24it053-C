import mongoose from "mongoose";
import { TIME_SLOTS, VISIT_TYPES } from "../utils/appointmentConstants.js";

function isValidDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

function getLocalDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Rejects invalid appointment input before any controller database access.
function validateAppointment(request, response, next) {
  const { doctorId, date, timeSlot, visitType } = request.body ?? {};

  if (typeof doctorId !== "string" || !mongoose.isValidObjectId(doctorId)) {
    return response
      .status(400)
      .json({ success: false, message: "doctorId must be a valid ObjectId" });
  }

  if (!isValidDateOnly(date)) {
    return response
      .status(400)
      .json({ success: false, message: "date must be a valid YYYY-MM-DD date" });
  }
  if (date < getLocalDateString(new Date())) {
    return response
      .status(400)
      .json({ success: false, message: "date cannot be in the past" });
  }
  if (!TIME_SLOTS.includes(timeSlot)) {
    return response
      .status(400)
      .json({ success: false, message: "timeSlot is not allowed" });
  }
  if (!VISIT_TYPES.includes(visitType)) {
    return response
      .status(400)
      .json({ success: false, message: "visitType is not allowed" });
  }

  return next();
}

export default validateAppointment;
