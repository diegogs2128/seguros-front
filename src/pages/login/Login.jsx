import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import ApiService from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { UserIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { MenuContext } from "../../context/MenuContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { loginUser, user } = useContext(AuthContext);
  const { setMenu } = useContext(MenuContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await ApiService.post("/auth/login", {
        email: username,
        contrasenia: password,
      });
      debugger;
      loginUser(data.data.user, data.data.accessToken, data.data.refreshToken);
      const menuResp = await ApiService.get("/menu");
      setMenu(menuResp.data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Error al iniciar sesión");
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
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Logo animado */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          <img className="h-12" src="/src/images/logo.png" alt="Logo" />
        </motion.div>

        <h1 className="text-2xl font-bold text-slate-800 mb-2 text-center">
          Bienvenido de nuevo 👋
        </h1>
        <p className="text-slate-500 mb-7 text-center text-sm">
          Ingresa a tu cuenta para continuar.
        </p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">
              Usuario o email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400">
                <UserIcon className="h-5 w-5" />
              </span>
              <input
                id="email"
                type="text"
                autoComplete="username"
                className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="usuario o correo"
                required
              />
            </div>
          </div>
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="password"
            >
              Contraseña <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-400">
                <LockClosedIcon className="h-5 w-5" />
              </span>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>
          </div>
          {error && (
            <motion.div
              className="text-red-600 text-sm text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {error}
            </motion.div>
          )}
          <motion.button
            type="submit"
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition duration-200"
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
          >
            Iniciar sesión
          </motion.button>
        </form>
        {/* Opcional: olvidaste tu contraseña */}
        <div className="text-right mt-3">
          <a href="#" className="text-sm text-blue-500 hover:underline">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
      </motion.div>

      {/* Footer */}
      <div className="mt-8 text-xs text-slate-400 absolute bottom-4 w-full text-center z-10">
        &copy; {new Date().getFullYear()} Mega Corredores de Seguros.
      </div>
    </main>
  );
}
