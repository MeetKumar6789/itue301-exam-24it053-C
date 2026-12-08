import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "medislot-auth";

// Restores the saved user session from local storage.
function getStoredAuth() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { user: null, token: null, role: null };
    }

    const parsed = JSON.parse(stored);
    return {
      user: parsed.user ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? parsed.user?.role ?? null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
}

// Provides persisted authentication state to the application.
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth);

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [auth]);

  function login(token, user) {
    setAuth({ token, user, role: user?.role ?? null });
  }

  function logout() {
    setAuth({ user: null, token: null, role: null });
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Returns the authentication context for a component.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
