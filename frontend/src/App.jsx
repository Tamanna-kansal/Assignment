import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import OnboardTenant from "./pages/OnboardTenant";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (

    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/onboard"
        element={
          <ProtectedRoute>
            <OnboardTenant />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Login />} />
    </Routes>

  );
}

export default App;
