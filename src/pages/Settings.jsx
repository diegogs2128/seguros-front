import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import UserAvatar from "../images/user-avatar-32.png";
import ApiService from "../services/api";

function Settings() {
  const { user, loginUser } = useContext(AuthContext);
  const [avatar, setAvatar] = useState(user?.avatar || UserAvatar);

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

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Configuración de perfil</h1>
      <div className="flex items-center space-x-4 mb-6">
        <img
          src={avatar}
          alt="Avatar"
          className="w-24 h-24 rounded-full object-cover"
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
      <div className="space-y-2 text-sm">
        <p>
          <span className="font-medium">Nombre:</span> {user?.nombres}
        </p>
        <p>
          <span className="font-medium">Rol:</span> {user?.rol}
        </p>
      </div>
    </div>
  );
}

export default Settings;
