"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("wof_token");
    if (!token) { setLoading(false); return; }
    api.get("/api/auth/profile")
      .then((r) => setUser(r.data))
      .catch(() => Cookies.remove("wof_token"))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/api/auth/login", { email, password });
    Cookies.set("wof_token", data.token, { expires: 7 });
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    Cookies.remove("wof_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
