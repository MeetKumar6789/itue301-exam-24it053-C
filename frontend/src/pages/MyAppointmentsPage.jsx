import { useEffect, useState } from "react";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { API_BASE } from "../utils/constants.js";

function getAppointments(payload) {
  const result = payload.data ?? payload;
  const records = Array.isArray(result) ? result : result.appointments;
  if (!Array.isArray(records)) {
    throw new Error("The server returned an invalid appointments response.");
  }
  return records;
}

// Displays the signed-in patient's appointments and handles cancellations.
function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_BASE}/appointments/my`, {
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

  async function handleCancel(appointmentNo) {
    setCancelLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE}/appointments/${encodeURIComponent(appointmentNo)}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Unable to cancel this appointment.");
      }
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.appointmentNo === appointmentNo
            ? { ...appointment, status: "cancelled" }
            : appointment,
        ),
      );
      setMessage("Appointment cancelled.");
    } catch (requestError) {
      setError(requestError.message || "Unable to cancel this appointment.");
    } finally {
      setCancelLoading(false);
    }
  }

  return (
    <section className="content-section">
      <p className="eyebrow">Your visits</p>
      <h1>My appointments</h1>
      {loading ? <p className="loading">Loading appointments…</p> : (
        <>
          {error && <p className="message message-error">{error}</p>}
          {message && <p className="message message-success">{message}</p>}
          {cancelLoading && <p className="loading">Updating appointment…</p>}
          {appointments.length === 0 ? (
            !error && <p className="empty-state">No appointments yet.</p>
          ) : (
            <div className="card-grid">
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.appointmentNo}
                  appointmentNo={appointment.appointmentNo}
                  doctorName={appointment.doctorId?.name ?? "Doctor"}
                  date={appointment.date}
                  timeSlot={appointment.timeSlot}
                  visitType={appointment.visitType}
                  status={appointment.status}
                  fee={appointment.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
