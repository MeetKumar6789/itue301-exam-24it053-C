export const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

export const VISIT_TYPES = ["in-person", "video"];

export const STATUS_COLORS = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#f97316",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
