import { useEffect, useState } from "react";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { API_BASE } from "../utils/constants.js";

const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

function getAppointments(payload) {
  const result = payload.data ?? payload;
  const records = Array.isArray(result) ? result : result.appointments;
  if (!Array.isArray(records)) {
    throw new Error("The server returned an invalid appointments response.");
  }
  return records;
}

// Lists a doctor's appointments and advances visits through their workflow.
function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [updatingNo, setUpdatingNo] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/appointments/doctor`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message || "Unable to load appointments.");
        }
        const records = getAppointments(payload);
        if (active) {
          setAppointments(records);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load appointments.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token]);

  async function advanceStatus(appointmentNo, nextStatus) {
    setStatusLoading(true);
    setUpdatingNo(appointmentNo);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE}/appointments/${encodeURIComponent(appointmentNo)}/status`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Unable to update appointment status.");
      }
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.appointmentNo === appointmentNo
            ? { ...appointment, status: nextStatus }
            : appointment,
        ),
      );
      setMessage(`Appointment ${appointmentNo} marked ${nextStatus}.`);
    } catch (requestError) {
      setError(
        requestError.message || "Unable to update appointment status.",
      );
    } finally {
      setStatusLoading(false);
      setUpdatingNo(null);
    }
  }

  return (
    <section className="content-section">
      <p className="eyebrow">Clinic workspace</p>
      <h1>Doctor panel</h1>
      {loading ? <p className="loading">Loading appointments…</p> : (
        <>
          {error && <p className="message message-error">{error}</p>}
          {message && <p className="message message-success">{message}</p>}
          {appointments.length === 0 ? (
            !error && <p className="empty-state">No appointments to display.</p>
          ) : (
            <div className="card-grid">
              {appointments.map((appointment) => {
                const nextStatus = NEXT_STATUS[appointment.status];
                return (
                  <div
                    className="doctor-appointment"
                    key={appointment.appointmentNo}
                  >
                    <AppointmentCard
                      appointmentNo={appointment.appointmentNo}
                      doctorName={appointment.doctorId?.name ?? "Doctor"}
                      date={appointment.date}
                      timeSlot={appointment.timeSlot}
                      visitType={appointment.visitType}
                      status={appointment.status}
                      fee={appointment.fee}
                      onCancel={() => {}}
                    />
                    {nextStatus && (
                      <button
                        className="button button-small status-action"
                        type="button"
                        onClick={() =>
                          advanceStatus(appointment.appointmentNo, nextStatus)
                        }
                        disabled={statusLoading}
                      >
                        {statusLoading && updatingNo === appointment.appointmentNo
                          ? "Updating…"
                          : `Mark ${nextStatus}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default DoctorPanel;
