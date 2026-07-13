import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setIsLoading(false);
    };
    checkSession();
  }, []);

  const login = async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === "test@example.com" && password === "password") {
          const userData = { id: "1", name: "Test User", email };
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
          toast.success("Successfully logged in!");
          resolve(userData);
        } else {
          reject(new Error("Invalid email or password"));
        }
      }, 1500);
    });
  };

  const register = async (data) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const userData = { id: Date.now().toString(), name: data.name, email: data.email };
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        toast.success("Account created successfully!");
        resolve(userData);
      }, 1500);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    toast.info("Logged out successfully");
  };

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};
