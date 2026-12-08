import { randomInt } from "node:crypto";

// Generates a timestamped appointment number with a random numeric suffix.
export function generateAppointmentNumber() {
  return `MS${Date.now()}${randomInt(100000, 1000000)}`;
}
