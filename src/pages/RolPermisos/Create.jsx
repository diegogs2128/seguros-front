import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function NuevoRolPermisoModal({ open, onClose, onSaved }) {
  const [roles, setRoles] = useState([]);
  const [permisos, setPermisos] = useState([]);
  const [rolId, setRolId] = useState("");
  const [permisoId, setPermisoId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    try {
      const [rolesRes, permisosRes] = await Promise.all([
        ApiService.get("/Roles"),
        ApiService.get("/Permiso"),
      ]);
      setRoles(rolesRes.data);
      setPermisos(permisosRes.data);
    } catch (err) {
      setError("Error al cargar datos");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!rolId || !permisoId) {
      setError("Seleccione el rol y permiso");
      return;
    }
    setLoading(true);
    try {
      await ApiService.post("/RolPermiso/Crear", { rolId, permisoId });
      setRolId("");
      setPermisoId("");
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
        <h2 className="text-xl font-bold mb-4">Nuevo Rol-Permiso</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Rol</label>
            <select
              value={rolId}
              onChange={(e) => setRolId(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Permiso</label>
            <select
              value={permisoId}
              onChange={(e) => setPermisoId(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {permisos.map((p) => (
                <option key={p.permisoId} value={p.permisoId}>
                  {p.opcionNombre} - {p.accionNombre}
                </option>
              ))}
            </select>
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

