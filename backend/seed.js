import dotenv from "dotenv";
import mongoose from "mongoose";
import Doctor from "./models/Doctor.js";

dotenv.config();

const doctors = [
  {
    name: "Dr. Asha Menon",
    specialization: "Family Medicine",
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Shah",
    specialization: "Cardiology",
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: "Dr. Leela Rao",
    specialization: "Dermatology",
    consultationFee: 800,
    isAvailable: false,
  },
];

// Upserts the sample doctors by name so repeated runs stay idempotent.
async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be set before seeding doctors.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  try {
    for (const doctor of doctors) {
      await Doctor.updateOne(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, runValidators: true },
      );
    }
    console.log(`Seeded ${doctors.length} doctors.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors().catch((error) => {
  console.error(`Unable to seed doctors: ${error.message}`);
  process.exitCode = 1;
});
