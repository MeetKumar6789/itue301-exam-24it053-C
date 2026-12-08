import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiFetch } from "../utils/api.js";

// Authenticates a patient or doctor with the clinic API.
function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  // Submits credentials and stores the returned session.
  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await apiFetch("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      if (!result.token || !result.user) {
        throw new Error("The server returned an invalid login response.");
      }

      login(result.token, result.user);
      navigate(result.user.role === "doctor" ? "/doctor" : "/book", {
        replace: true,
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-card login-card">
      <p className="eyebrow">Welcome to MediSlot</p>
      <h1>Sign in to your account</h1>
      <p className="muted">
        Book a visit or manage your clinic appointments.
      </p>
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            autoComplete="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="message message-error">{error}</p>}
        <button className="button" type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;
