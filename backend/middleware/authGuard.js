import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Verifies the Bearer token and attaches its trusted identity to the request.
function authGuard(request, response, next) {
  const authorization = request.get("Authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return response
      .status(401)
      .json({ success: false, message: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET);
    if (
      typeof decoded !== "object" ||
      typeof decoded.id !== "string" ||
      !mongoose.isValidObjectId(decoded.id) ||
      !["patient", "doctor", "admin"].includes(decoded.role)
    ) {
      return response
        .status(401)
        .json({ success: false, message: "Invalid or expired token" });
    }

    request.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch {
    return response
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
}

export default authGuard;
