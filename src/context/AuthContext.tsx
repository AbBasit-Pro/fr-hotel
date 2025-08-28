"use client";
import { createContext, useState, useContext, ReactNode, useEffect } from "react";

type UserType = {
  name?: string;
  email?: string;
};

export type AuthContextType = {
  token: string | null;
  role: string | null;
  user: UserType | null;
  login: (t: string, r: string, u?: UserType, expiry?: number) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [user, setUser] = useState<UserType | null>(null);

  // ✅ Restore from localStorage on refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");
    const savedUser = localStorage.getItem("user");
    const expiry = localStorage.getItem("expiry");

    if (savedToken && savedRole && expiry) {
      if (Date.now() < parseInt(expiry)) {
        setToken(savedToken);
        setRole(savedRole);
        if (savedUser) setUser(JSON.parse(savedUser));
      } else {
        logout(); // auto-logout if expired
      }
    }
  }, []);

  // ✅ Login with user info + optional expiry
  const login = (t: string, r: string, u?: UserType, expiry: number = 60 * 60 * 1000) => {
    setToken(t);
    setRole(r);
    setUser(u || null);

    localStorage.setItem("token", t);
    localStorage.setItem("role", r);
    if (u) localStorage.setItem("user", JSON.stringify(u));
    localStorage.setItem("expiry", String(Date.now() + expiry)); // default 1h expiry
  };

  // ✅ Logout clears everything
  const logout = () => {
    setToken(null);
    setRole(null);
    setUser(null);

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("expiry");
  };

  return (
    <AuthContext.Provider value={{ token, role, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
