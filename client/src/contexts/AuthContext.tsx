import { createContext, useContext, useState, useCallback, type ReactNode, useEffect } from "react";
import apiClient from "@/services/api";

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextType {
  // 状态
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;

  // 操作
  register: (username: string, email: string, password: string) => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 从本地存储加载登录状态
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken) {
      setToken(savedToken);
    }
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }
  }, []);

  // 保存登录状态到本地存储
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  // 保存用户信息到本地存储
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const register = useCallback(async (username: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post("/auth/register", {
        username,
        email,
        password
      });

      if (response.data.success) {
        const loginResponse = await apiClient.post("/auth/login", {
          identifier: username,
          password
        });

        if (loginResponse.data.success) {
          setUser(loginResponse.data.user);
          setToken(loginResponse.data.token);
        } else {
          throw new Error(loginResponse.data.message || "注册成功但登录失败");
        }
      } else {
        throw new Error(response.data.message || "注册失败");
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post("/auth/login", {
        identifier,
        password
      });

      if (response.data.success) {
        setUser(response.data.user);
        setToken(response.data.token);
      } else {
        throw new Error(response.data.message || "登录失败");
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!token,
        isLoading,
        token,
        register,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
