import React from "react";
import { STATUS_COLORS } from "../utils/constants.js";
import { formatDate } from "../utils/formatters.js";

// Presents appointment details and exposes cancellation only for booked visits.
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] ?? STATUS_COLORS.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-card-heading">
        <div>
          <p className="eyebrow">Appointment</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span
          className="status-badge"
          style={{ backgroundColor: badgeColor }}
          aria-label={`Status: ${status}`}
        >
          {status}
        </span>
      </div>
      <dl className="appointment-details">
        <div>
          <dt>Doctor</dt>
          <dd>{doctorName}</dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{formatDate(date)}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType}
            {visitType === "video" && <span className="video-tag">VIDEO</span>}
          </dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>
      {status === "booked" && (
        <button
          className="button button-outline button-small"
          type="button"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}

export default AppointmentCard;
