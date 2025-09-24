import { Routes, Route, Navigate } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";
import { ConfirmProvider } from "./utils/confirm";
import { jwtDecode } from "jwt-decode";
import { clearSesstion, getToken, isValidToken } from "./utils/token";
import { useEffect } from "react";
import { LoadingProvider } from "./context/loadingContext";
import LoadingOverlay from "./utils/LoadingOverlay";



function ProtectedRoute({ children }) {
  const token = getToken();

  if (!token || !isValidToken(token)) {
    clearSesstion();
    return <Navigate to="/auth/sign-in" replace />;
  }

  return children;
}


function App() {

  return (
    <LoadingProvider>
      <ConfirmProvider>
        <Routes>
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/auth/*" element={<Auth />} />
          <Route path="*" element={<Navigate to="/dashboard/home" replace />} />
        </Routes>
          <LoadingOverlay />
      </ConfirmProvider>
    </LoadingProvider>
  );
}

export default App;
