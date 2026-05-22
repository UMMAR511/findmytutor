import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../services/api";
import { User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: any) => Promise<User>;
  logout: () => void;
  updateLocalProfile: (payload: { name: string; phone: string; password?: string }) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function initUser() {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        try {
          // Verify token against /api/auth/me
          const response = await api.get("/auth/me");
          setUser(response.data);
          setToken(storedToken);
        } catch (err) {
          console.error("Session expired or invalid token.", err);
          // Auto clean up
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    initUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token: receivedToken, user: receivedUser } = response.data;
      
      localStorage.setItem("token", receivedToken);
      setToken(receivedToken);
      setUser(receivedUser);
      setLoading(false);
      return receivedUser;
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.response?.data?.error || "Invalid username or password.");
    }
  };

  const register = async (payload: any): Promise<User> => {
    setLoading(true);
    try {
      const response = await api.post("/auth/register", payload);
      const { token: receivedToken, user: receivedUser } = response.data;

      localStorage.setItem("token", receivedToken);
      setToken(receivedToken);
      setUser(receivedUser);
      setLoading(false);
      return receivedUser;
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.response?.data?.error || "Registration failed.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const updateLocalProfile = async (payload: { name: string; phone: string; password?: string }): Promise<User> => {
    try {
      const response = await api.put("/auth/profile", payload);
      const updatedUser = response.data.user;
      setUser(updatedUser);
      return updatedUser;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Profile update failed.");
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateLocalProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
