import React from "react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiFetch } from "../utils/api.js";
import { TIME_SLOTS, VISIT_TYPES } from "../utils/constants.js";
import { calcFee } from "../utils/formatters.js";

// Returns today's date in the format expected by a date input.
function todayAsInputValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

// Loads available doctors and submits a patient's appointment request.
function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [doctorError, setDoctorError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState(VISIT_TYPES[0]);

  useEffect(() => {
    let active = true;

    // Fetches the currently bookable doctors.
    async function loadDoctors() {
      setLoading(true);
      setDoctorError("");
      try {
        const records = await apiFetch("/doctors", { token });
        if (!Array.isArray(records)) {
          throw new Error("Unable to load doctors.");
        }
        if (active) {
          setDoctors(records.filter((doctor) => doctor.isAvailable === true));
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/", { replace: true });
        } else if (active) {
          setDoctorError(requestError.message || "Unable to load doctors.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, [logout, navigate, token]);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor._id === doctorId),
    [doctors, doctorId],
  );
  const payableFee = selectedDoctor
    ? calcFee(selectedDoctor.consultationFee, visitType)
    : "—";

  // Books the selected doctor, date, and visit slot.
  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const appointment = await apiFetch("/appointments", {
        token,
        method: "POST",
        body: { doctorId, date, timeSlot, visitType },
      });
      setMessage({
        type: "success",
        text: `Appointment booked! Your appointment number is ${appointment.appointmentNo}`,
      });
      setDoctorId("");
      setDate("");
      setTimeSlot(TIME_SLOTS[0]);
      setVisitType(VISIT_TYPES[0]);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
      } else {
        setMessage({
          type: "error",
          text: requestError.message || "Unable to book this appointment.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-card booking-card">
      <p className="eyebrow">Schedule a visit</p>
      <h1>Book an appointment</h1>
      {loading ? (
        <p className="loading">Loading doctors…</p>
      ) : doctorError ? (
        <p className="message message-error">{doctorError}</p>
      ) : (
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Doctor
            <select
              value={doctorId}
              onChange={(event) => setDoctorId(event.target.value)}
              required
            >
              <option value="">Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name}
                  {doctor.specialization ? ` · ${doctor.specialization}` : ""}
                </option>
              ))}
            </select>
          </label>
          {doctors.length === 0 && (
            <p className="muted">No doctors are currently available.</p>
          )}
          <label>
            Date
            <input
              type="date"
              min={todayAsInputValue()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>
          <label>
            Time
            <select
              value={timeSlot}
              onChange={(event) => setTimeSlot(event.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="visit-options">
            <legend>Visit type</legend>
            {VISIT_TYPES.map((type) => (
              <label className="radio-option" key={type}>
                <input
                  type="radio"
                  name="visitType"
                  value={type}
                  checked={visitType === type}
                  onChange={(event) => setVisitType(event.target.value)}
                />
                {type === "in-person" ? "In person" : "Video"}
              </label>
            ))}
          </fieldset>
          <p className="payable-fee">
            Payable fee: <strong>₹{payableFee}</strong>
          </p>
          {message.text && (
            <p
              className={`message ${
                message.type === "success" ? "message-success" : "message-error"
              }`}
              role="status"
            >
              {message.text}
            </p>
          )}
          <button
            className="button"
            type="submit"
            disabled={submitting || doctors.length === 0}
          >
            {submitting ? "Booking…" : "Confirm appointment"}
          </button>
        </form>
      )}
    </section>
  );
}

export default BookAppointmentPage;
