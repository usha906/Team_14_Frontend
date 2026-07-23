import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem("qc_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);

  // Keep multiple tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "qc_user") setUser(readStoredUser());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistSession = (jwtResponse) => {
    localStorage.setItem("qc_access_token", jwtResponse.accessToken);
    localStorage.setItem("qc_refresh_token", jwtResponse.refreshToken);
    const nextUser = {
      userId: jwtResponse.userId,
      fullName: jwtResponse.fullName,
      email: jwtResponse.email,
      roles: jwtResponse.roles, // e.g. ["CUSTOMER"] | ["VENDOR"] | ["ADMIN"]
    };
    localStorage.setItem("qc_user", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  };

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      return persistSession(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setLoading(true);
    try {
      const res = await authApi.register(payload);
      // Registration does not auto-issue tokens for VENDOR (pending admin approval),
      // so callers decide whether to redirect to login or straight in.
      return res.data;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("qc_access_token");
    localStorage.removeItem("qc_refresh_token");
    localStorage.removeItem("qc_user");
    setUser(null);
  }, []);

  // The backend sends Spring Security authority strings prefixed with "ROLE_"
  // (e.g. "ROLE_ADMIN"). This helper accepts either format so callers can
  // write hasRole("ADMIN") or hasRole("ROLE_ADMIN") interchangeably.
  const hasRole = useCallback(
    (role) => {
      if (!user?.roles) return false;
      const normalized = role.startsWith("ROLE_") ? role : `ROLE_${role}`;
      return user.roles.includes(normalized) || user.roles.includes(role);
    },
    [user]
  );

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
