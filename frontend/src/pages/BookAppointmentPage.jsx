import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { API_BASE, TIME_SLOTS, VISIT_TYPES } from "../utils/constants.js";
import { calcFee } from "../utils/formatters.js";

function getRecordId(record) {
  return record?._id ?? record?.id ?? "";
}

function getList(payload, key) {
  const result = payload.data ?? payload;
  const list = Array.isArray(result) ? result : result[key];
  if (!Array.isArray(list)) {
    throw new Error(`The server returned an invalid ${key} response.`);
  }
  return list;
}

function todayAsInputValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

// Loads available doctors and submits a patient's appointment request.
function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [doctorError, setDoctorError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState(VISIT_TYPES[0]);

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      setDoctorsLoading(true);
      setDoctorError("");
      try {
        const response = await fetch(`${API_BASE}/doctors`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message || "Unable to load doctors.");
        }
        const records = getList(payload, "doctors");
        if (active) {
          setDoctors(records.filter((doctor) => doctor.isAvailable === true));
        }
      } catch (requestError) {
        if (active) {
          setDoctorError(requestError.message || "Unable to load doctors.");
        }
      } finally {
        if (active) {
          setDoctorsLoading(false);
        }
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, [token]);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => String(getRecordId(doctor)) === doctorId),
    [doctors, doctorId],
  );
  const payableFee = selectedDoctor
    ? calcFee(selectedDoctor.consultationFee, visitType)
    : "—";

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE}/appointments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const payload = await response.json();

      if (response.status === 409) {
        throw new Error("This slot is already booked");
      }
      if (!response.ok) {
        throw new Error(payload.message || "Unable to book this appointment.");
      }

      setMessage({ type: "success", text: "Appointment booked successfully." });
      setDate("");
    } catch (requestError) {
      setMessage({
        type: "error",
        text: requestError.message || "Unable to book this appointment.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-card booking-card">
      <p className="eyebrow">Schedule a visit</p>
      <h1>Book an appointment</h1>
      {doctorsLoading ? (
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
                <option key={getRecordId(doctor)} value={getRecordId(doctor)}>
                  {doctor.name}
                  {doctor.specialty ? ` · ${doctor.specialty}` : ""}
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
            disabled={loading || doctors.length === 0}
          >
            {loading ? "Booking…" : "Confirm appointment"}
          </button>
        </form>
      )}
    </section>
  );
}

export default BookAppointmentPage;
