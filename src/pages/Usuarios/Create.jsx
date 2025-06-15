import React, { useState, useEffect } from "react";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function NuevoUsuarioModal({ open, onClose, onSaved }) {
  const [roles, setRoles] = useState([]);
  const [rolSelected, setRolSelected] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [documento, setDocumento] = useState(null);
  const [email, setEmail] = useState("");
  const [hashPassword, setHashPassword] = useState("");
  const [telefono, setTelefono] = useState("");
  const [activo, setActivo] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const obtenerRoles = async () => {
      try {
        const response = await ApiService.get("/Roles/Roles");
        setRoles(response.data || []);
      } catch (err) {
        setRoles([]);
        setError("No se pudieron cargar los roles");
      }
    };
    obtenerRoles();
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    debugger;
    if (!nombre.trim()) return setError("El nombre es obligatorio");
    if (!rolSelected) return setError("Debe seleccionar un rol");
    console.log(rolSelected);
    setLoading(true);
    try {
      const data = await ApiService.post("/Trabajador/Crear", {
        nombre,
        apellido,
        documento,
        email,
        telefono,
        activo,
        rolId: rolSelected,
        hashPassword,
      });

      setNombre("");
      setApellido("");
      setDocumento("");
      setEmail("");
      setTelefono("");
      setRolSelected("");
      setActivo(true);
      setHashPassword("");

      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar");
    }
    setLoading(false);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Nuevo Usuario</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="form-input w-full"
              autoFocus
              required
              placeholder="Ej: Juan"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Apellido</label>
            <input
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Ej: Pérez"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Nro Documento
            </label>
            <input
              type="number"
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Ej: 12345678"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Correo</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Ej: usuario@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña</label>
            <input
              type="password"
              value={hashPassword}
              onChange={(e) => setHashPassword(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Mínimo 8 caracteres"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input
              type="text"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Ej: 987654321"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Rol</label>
            <select
              value={rolSelected}
              onChange={(e) => setRolSelected(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione un rol</option>
              {roles.map((rol) => (
                <option key={rol.id} value={String(rol.id)}>
                  {rol.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={activo}
                onChange={() => setActivo((a) => !a)}
                className="form-checkbox"
              />
              <span className="ml-2">Activo</span>
            </label>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
