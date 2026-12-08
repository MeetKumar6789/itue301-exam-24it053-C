import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import requestLogger from "./middleware/requestLogger.js";
import "./listeners/reminderListener.js";

dotenv.config();

const app = express();

app.use(requestLogger);
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/doctors", doctorRoutes);
app.use("/api/v1/appointments", appointmentRoutes);

app.get("/api/v1/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

// Connects MongoDB before accepting API requests.
async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be set before starting the API.");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set before starting the API.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error(`Unable to start MediSlot API: ${error.message}`);
  process.exitCode = 1;
});
