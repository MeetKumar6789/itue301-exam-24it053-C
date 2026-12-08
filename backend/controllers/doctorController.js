import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";

const DOCTOR_FIELDS = "_id name specialization consultationFee isAvailable";

// Returns public doctor details without exposing internal fields.
export const listDoctors = asyncHandler(async (_request, response) => {
  const doctors = await Doctor.find({}).select(DOCTOR_FIELDS).lean();
  response.status(200).json(
    doctors.map((doctor) => ({
      _id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      consultationFee: doctor.consultationFee,
      isAvailable: doctor.isAvailable,
    })),
  );
});

// Flips the availability flag for the selected doctor profile.
export const toggleDoctorAvailability = asyncHandler(
  async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      throw httpError(400, "Invalid doctor id");
    }

    const doctor = await Doctor.findById(request.params.id);
    if (!doctor) {
      throw httpError(404, "Doctor not found");
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    response.status(200).json({
      _id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      consultationFee: doctor.consultationFee,
      isAvailable: doctor.isAvailable,
    });
  },
);
