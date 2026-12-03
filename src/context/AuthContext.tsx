"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { authApi } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isLoggedIn: boolean;
  isReady: boolean;
  login: (token: string) => void;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeUser(token: string): User | null {
  try {
    const payload = jwtDecode<{ id?: string; name?: string; email?: string; role?: string }>(token);
    if (!payload.id && !payload.email) return null;
    return { id: payload.id ?? "", name: payload.name ?? "", email: payload.email ?? "", role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  const refreshUser = useCallback(() => {
    const t = localStorage.getItem("token");
    if (t) {
      const u = decodeUser(t);
      if (u) {
        setToken(t);
        setUser(u);
        return;
      }
      localStorage.removeItem("token");
    }
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    refreshUser();
    setIsReady(true);
    if (localStorage.getItem("token")) {
      authApi.verifyToken().catch(() => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      });
    }
  }, [refreshUser]);

  const login = useCallback((newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(decodeUser(newToken));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, isLoggedIn: !!user, isReady, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
