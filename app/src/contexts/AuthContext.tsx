import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { api } from "../services/api";

interface User {
  id: number;
  username: string;
  name: string;
  email?: string;
  role: "admin" | "user";
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = "auth_token";
const USER_KEY = "user_data";

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function removeItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  async function loadStoredAuth() {
    try {
      const storedUser = await getItem(USER_KEY);
      const storedToken = await getItem(TOKEN_KEY);

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        api.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
      }
    } catch (error) {
      console.error("Error loading stored auth:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(username: string, password: string) {
    try {
      // ✅ CORRIGIDO: rota correta /auth/login
      const response = await api.post("/auth/login", { username, password });
      
      if (response.data.success) {
        // ✅ CORRIGIDO: estrutura correta response.data.data
        const { user: userData, token } = response.data.data;
        
        await setItem(USER_KEY, JSON.stringify(userData));
        if (token) {
          await setItem(TOKEN_KEY, token);
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
        
        setUser(userData);
        return { success: true };
      }
      
      return { success: false, message: response.data.message || "Erro ao fazer login" };
    } catch (error: any) {
      console.error("Login error:", error);
      return { 
        success: false, 
        message: error.response?.data?.message || "Erro de conexão. Tente novamente." 
      };
    }
  }

  async function logout() {
    try {
      // ✅ CORRIGIDO: API não tem rota de logout, apenas limpar localmente
      // A API é stateless (JWT), não precisa notificar o servidor
      await removeItem(USER_KEY);
      await removeItem(TOKEN_KEY);
      delete api.defaults.headers.common["Authorization"];
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAdmin }}>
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