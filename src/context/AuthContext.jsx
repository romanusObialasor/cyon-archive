import { useState } from "react";
import api from "../api/axios";
import { AuthContext } from "./useAuth";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("cyon_user");
    const token = localStorage.getItem("cyon_token");

    if (!storedUser || !token) return null;

    try {
      return JSON.parse(storedUser);
    } catch {
      localStorage.removeItem("cyon_user");
      localStorage.removeItem("cyon_token");
      return null;
    }
  });

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    if (data.success) {
      localStorage.setItem("cyon_token", data.token);
      localStorage.setItem("cyon_user", JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem("cyon_token");
    localStorage.removeItem("cyon_user");
    setUser(null);
  };

  const canManageStation = (stationId) => {
    if (!user || !stationId) return false;
    if (user.role === "SUPERADMIN") return true;
    const assignedId =
      typeof user.assignedStation === "object"
        ? user.assignedStation?._id
        : user.assignedStation;
    return user.role === "STATION_ADMIN" && assignedId === stationId;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isSuperAdmin: user?.role === "SUPERADMIN",
        isStationAdmin: user?.role === "STATION_ADMIN",
        canManageStation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
