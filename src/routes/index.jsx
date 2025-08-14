import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import PrivateRoute from "./PrivateRoute";
import Formatos from "../pages/Formatos/Formatos";
import Versiones from "../pages/FormatoVersion/Versiones";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/formatos"
          element={
            <PrivateRoute>
              <Formatos />
            </PrivateRoute>
          }
        />
        <Route
          path="/formatos/:idFormato/versiones"
          element={
            <PrivateRoute>
              <Versiones />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
