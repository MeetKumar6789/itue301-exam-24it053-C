import { randomBytes } from "node:crypto";

// Generates a short, collision-resistant appointment reference.
export function generateAppointmentNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = randomBytes(4).toString("hex").toUpperCase();
  return `APT-${timestamp}-${randomPart}`;
}
