import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import UserAvatar from "../images/user-avatar-32.png";
import ApiService from "../services/api";

function Settings() {
  const { user, loginUser } = useContext(AuthContext);
  const [avatar, setAvatar] = useState(user?.avatar || UserAvatar);
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [passwordStatus, setPasswordStatus] = useState(null);

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const { url } = await ApiService.post(
          "/Usuario/ActualizarAvatar",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        if (url) {
          setAvatar(url);
          const token = localStorage.getItem("token");
          const refreshToken = localStorage.getItem("refreshToken");
          loginUser({ ...user, avatar: url }, token, refreshToken);
        }
      } catch (error) {
        console.error("Error uploading avatar", error);
      }
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (passwords.new !== passwords.confirm) {
      setPasswordStatus({ type: "error", msg: "Las contraseñas no coinciden" });
      return;
    }
    try {
      await ApiService.post("/auth/change-password", {
        currentPassword: passwords.current,
        newPassword: passwords.new,
      });
      setPasswordStatus({ type: "success", msg: "Contraseña actualizada" });
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (error) {
      console.error("Error changing password", error);
      setPasswordStatus({ type: "error", msg: "No se pudo actualizar" });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow">
      <h1 className="text-2xl font-semibold mb-6">Configuración de perfil</h1>
      <div className="flex items-center gap-6 mb-8">
        <img
          src={avatar}
          alt="Avatar"
          className="w-24 h-24 rounded-full object-cover border"
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cambiar avatar
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
          />
        </div>
      </div>

      <div className="space-y-2 text-sm mb-10">
        <p>
          <span className="font-medium">Nombre:</span> {user?.nombres}
        </p>
        <p>
          <span className="font-medium">Rol:</span> {user?.rol}
        </p>
      </div>


      <form onSubmit={handlePasswordChange} className="space-y-4">
        <h2 className="text-lg font-semibold">Cambiar contraseña</h2>
        <div>
          <label className="block text-sm font-medium mb-1">
            Contraseña actual
          </label>
          <input
            type="password"
            value={passwords.current}
            onChange={(e) =>
              setPasswords({ ...passwords, current: e.target.value })
            }
            className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Nueva contraseña
          </label>
          <input
            type="password"
            value={passwords.new}
            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
            className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Confirmar nueva contraseña
          </label>
          <input
            type="password"
            value={passwords.confirm}
            onChange={(e) =>
              setPasswords({ ...passwords, confirm: e.target.value })
            }
            className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
            required
          />
        </div>
        {passwordStatus && (
          <p
            className={`text-sm ${
              passwordStatus.type === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {passwordStatus.msg}
          </p>
        )}
        <button
          type="submit"
          className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-4 py-2 rounded"
        >
          Actualizar contraseña
        </button>
      </form>

    </div>
  );
}

export default Settings;
