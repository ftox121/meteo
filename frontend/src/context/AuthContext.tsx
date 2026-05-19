import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { api, setAccessToken } from "../api/client";
import { User } from "../types";

const TOKEN_KEY = "meter_ocr_access_token";

// expo-secure-store doesn't work on web — fall back to localStorage
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      return localStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async deleteItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

type AuthContextValue = {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function persistToken(nextToken: string | null) {
    setToken(nextToken);
    setAccessToken(nextToken);

    if (nextToken) {
      await storage.setItem(TOKEN_KEY, nextToken);
    } else {
      await storage.deleteItem(TOKEN_KEY);
    }
  }

  async function refreshProfile() {
    const response = await api.get<User>("/users/me");
    setUser(response.data);
  }

  async function login(email: string, password: string) {
    const response = await api.post("/auth/login", { email, password });
    await persistToken(response.data.accessToken);
    setUser(response.data.user);
  }

  async function register(email: string, password: string, fullName?: string) {
    const response = await api.post("/auth/register", { email, password, fullName });
    await persistToken(response.data.accessToken);
    setUser(response.data.user);
  }

  async function logout() {
    await persistToken(null);
    setUser(null);
  }

  useEffect(() => {
    async function load() {
      try {
        const savedToken = await storage.getItem(TOKEN_KEY);

        if (savedToken) {
          await persistToken(savedToken);
          await refreshProfile();
        }
      } catch {
        await persistToken(null);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, refreshProfile }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return value;
}
