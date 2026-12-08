import React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiFetch } from "../utils/api.js";

// Loads, filters, and cancels the signed-in patient's appointments.
function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    let active = true;

    // Fetches the signed-in patient's appointment list.
    async function loadAppointments() {
      setLoading(true);
      setError("");
      try {
        const records = await apiFetch("/appointments/my", { token });
        if (!Array.isArray(records)) {
          throw new Error("Unable to load your appointments. Please try again.");
        }
        if (active) {
          setAppointments(records);
        }
      } catch (requestError) {
        if (!active) {
          return;
        }
        if (requestError.status === 401) {
          logout();
          navigate("/", { replace: true });
        } else {
          setError("Unable to load your appointments. Please try again.");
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
  }, [logout, navigate, token]);

  // Cancels the selected appointment and replaces only its local record.
  async function handleCancel(appointmentNo) {
    const found = appointments.find(
      (appointment) => appointment.appointmentNo === appointmentNo,
    );
    if (!found) {
      setError("Unable to cancel this appointment.");
      return;
    }

    setCancelLoading(true);
    setError("");
    try {
      const updatedAppointment = await apiFetch(
        `/appointments/${encodeURIComponent(found._id)}/cancel`,
        { token, method: "PATCH" },
      );
      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment._id === found._id ? updatedAppointment : appointment,
        ),
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
      } else {
        setError(requestError.message || "Unable to cancel this appointment.");
      }
    } finally {
      setCancelLoading(false);
    }
  }

  const visible = appointments.filter(
    (appointment) =>
      (statusFilter === "All" || appointment.status === statusFilter) &&
      (typeFilter === "All" || appointment.visitType === typeFilter),
  );

  if (loading) {
    return <p className="loading">Loading your appointments…</p>;
  }

  if (error && appointments.length === 0) {
    return (
      <section className="content-section">
        <p className="message message-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="content-section">
      <p className="eyebrow">Your visits</p>
      <h1>My appointments</h1>
      {error && <p className="message message-error">{error}</p>}
      {cancelLoading && <p className="loading">Updating appointment…</p>}
      {appointments.length > 0 && (
        <div className="filter-row">
          <label>
            Status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              {[
                "All",
                "booked",
                "checked-in",
                "in-consultation",
                "completed",
                "cancelled",
              ].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Visit type
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              {["All", "in-person", "video"].map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {appointments.length === 0 ? (
        <p className="empty-state">No appointments yet.</p>
      ) : visible.length === 0 ? (
        <p className="empty-state">No appointments match these filters.</p>
      ) : (
        <div className="card-grid">
          {visible.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name}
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
    </section>
  );
}

export default MyAppointmentsPage;
