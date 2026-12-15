import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import StationExplorerPage from "./pages/StationExplorerPage";
import LoginPage from "./pages/LoginPage";
import SuperAdminPage from "./pages/SuperAdminPage";
import StationAdminPage from "./pages/StationAdminPage";
import ProtectedRoute from "./components/common/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      {/* Public Phases */}
      <Route path="/" element={<HomePage />} />
      <Route path="/stations/:stationId" element={<StationExplorerPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Role-Protected Dashboards */}
      <Route
        path="/superadmin"
        element={
          <ProtectedRoute allowedRole="SUPERADMIN">
            <SuperAdminPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/station-admin"
        element={
          <ProtectedRoute allowedRole="STATION_ADMIN">
            <StationAdminPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
