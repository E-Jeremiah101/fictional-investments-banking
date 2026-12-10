import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/axios.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user);
      return response.data.user;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  };

  const verifyTransactionPin = async (challengeToken, pin) => {
    const response = await api.post("/auth/verify-transaction-pin", {
      challengeToken,
      pin,
    });
    await refreshUser();
    return response.data;
  };

  const register = async (formData) => {
    const response = await api.post("/auth/register", formData);
    await refreshUser();
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      setUser(null);
    }
  };

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const cleaned = Object.fromEntries(
        Object.entries(patch || {}).filter(([, value]) => value !== undefined),
      );
      return { ...prev, ...cleaned };
    });
  }, []);

  const value = {
    user,
    loading,
    login,
    verifyTransactionPin,
    register,
    logout,
    refreshUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
