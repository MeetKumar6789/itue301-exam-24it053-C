import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Shows navigation links that match the current authentication state.
function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <>
      <div className="top-strip" />
      <header className="site-header">
        <div className="nav-container">
          <Link className="brand" to="/" aria-label="MediSlot home">
            Medi<span>Slot</span>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            {token ? (
              <>
                <Link to="/book">Book</Link>
                <Link to="/my-appointments">My Appointments</Link>
                {role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
                <button className="nav-logout" type="button" onClick={logout}>
                  Logout
                </button>
                <Link className="button button-pill nav-appointment" to="/book">
                  Make an Appointment
                </Link>
              </>
            ) : (
              <Link className="button button-pill" to="/">
                Login
              </Link>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}

export default NavBar;
