import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ApiService from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { MenuContext } from "../../context/MenuContext";
import { useMicrosoftAuth as shouldUseMicrosoftAuth } from "../../config/auth";
import logo from "./../../images/logo.png";

export default function Login() {
  const [error, setError] = useState("");
  const [authenticating, setAuthenticating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loginWithMicrosoft, loginUser, user } = useContext(AuthContext);
  const { setMenu } = useContext(MenuContext);
  const navigate = useNavigate();
  //const useMicrosoftAuth = shouldUseMicrosoftAuth;
  const useMicrosoftAuth = false;

  useEffect(() => {
    const fetchMenuAndRedirect = async () => {
      try {
        const menuResp = await ApiService.get("/menu");
        setMenu(menuResp.data);
        navigate("/dashboard");
      } catch (err) {
        setError(
          err?.message || "No se pudo cargar el menú después del inicio de sesión."
        );
      }
    };

    if (user) {
      fetchMenuAndRedirect();
    }
  }, [navigate, setMenu, user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Debes ingresar tu correo corporativo y contraseña.");
      return;
    }

    setError("");
    setAuthenticating(true);
    try {
      if (useMicrosoftAuth) {
        sessionStorage.setItem(
          "pending-login-credentials",
          JSON.stringify({
            email: email.trim(),
            password,
          })
        );
        await loginWithMicrosoft({ email: email.trim() });
      } else {
        const backendData = await ApiService.post("/auth/login", {
          email: email.trim(),
          contrasenia: password,
        });
        const { user: backendUser, accessToken, refreshToken } =
          backendData.data || {};

        if (!backendUser || !accessToken) {
          throw new Error("Respuesta inválida del servidor de autenticación.");
        }

        loginUser(backendUser, accessToken, refreshToken);
      }
    } catch (err) {
      setError(
        err?.message ||
          (useMicrosoftAuth
            ? "Error al iniciar sesión con Microsoft. Intenta nuevamente."
            : "Error al iniciar sesión. Intenta nuevamente.")
      );
    } finally {
      setAuthenticating(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-blue-200 via-slate-100 to-indigo-200 relative">
      {/* Fondo decorativo animado opcional */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-white/30 to-indigo-400/10 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      />

      <motion.div
        className="relative z-10 max-w-md w-full mx-auto p-10 rounded-2xl shadow-2xl bg-white/80 backdrop-blur-lg"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}>
        {/* Logo animado */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.7 }}>
          <img className="h-12" src={logo} alt="Logo" />
        </motion.div>

        <h1 className="text-2xl font-bold text-slate-800 mb-2 text-center">
          Bienvenido de nuevo 👋
        </h1>
        <p className="text-slate-500 mb-7 text-center text-sm">
          {useMicrosoftAuth
            ? "Ingresa tu correo corporativo y contraseña y abriremos la ventana de inicio de sesión de Microsoft sin salir de la aplicación."
            : "Ingresa tu correo corporativo y contraseña para acceder con tu cuenta."}
        </p>
        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <motion.div
              className="text-red-600 text-sm text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}>
              {error}
            </motion.div>
          )}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Correo corporativo
            </label>
            <input
              type="email"
              name="email"
              autoComplete="username"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={email}
              placeholder="Ingresar correo"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Ingresar contraseña"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <motion.button
            type="submit"
            disabled={authenticating}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition duration-200"
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}>
            {authenticating
              ? "Procesando solicitud..."
              : useMicrosoftAuth
                ? "Iniciar sesión con Microsoft"
                : "Iniciar sesión"}
          </motion.button>
        </form>
      </motion.div>

      {/* Footer */}
      <div className="mt-8 text-xs text-slate-400 absolute bottom-4 w-full text-center z-10">
        &copy; {new Date().getFullYear()} Mega Corredores de Seguros.
      </div>
    </main>
  );
}
