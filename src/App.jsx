import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import "./css/style.css";
import "./charts/ChartjsConfig";
import Login from "./pages/login/Login";
import Dashboard from "./pages/Dashboard";
import Ramos from "./pages/Ramos/Ramos";
import PrivateRoute from "./routes/PrivateRoute";
import MainLayout from "./pages/MainLayout";

function App() {
  const location = useLocation();

  useEffect(() => {
    document.querySelector("html").style.scrollBehavior = "auto";
    window.scroll({ top: 0 });
    document.querySelector("html").style.scrollBehavior = "";
  }, [location.pathname]);

  return (
    <Routes>
      {/* Login fuera del layout */}
      <Route path="/" element={<Login />} />
      {/* Todo lo interno va bajo el layout */}
      <Route
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/companias/ramos" element={<Ramos />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
