import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Registers a patient and never accepts a client-supplied role.
export const register = asyncHandler(async (request, response) => {
  const { name, email, password, phone } = request.body ?? {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !EMAIL_PATTERN.test(normalizedEmail) ||
    typeof password !== "string" ||
    !password
  ) {
    throw httpError(400, "Name, valid email, and password are required");
  }
  if (
    phone !== undefined &&
    (typeof phone !== "string" || !/^\d{10}$/.test(phone))
  ) {
    throw httpError(400, "Phone must contain exactly 10 digits");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    ...(phone !== undefined && { phone }),
    role: "patient",
  });

  response.status(201).json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

// Verifies credentials and issues a one-hour JWT for the stored user role.
export const login = asyncHandler(async (request, response) => {
  const { email, password } = request.body ?? {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string" || !password) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  response.status(200).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      role: user.role,
    },
  });
});
