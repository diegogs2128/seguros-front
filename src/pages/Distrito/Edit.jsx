import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function EditDistritoModal({
  open,
  onClose,
  onSaved,
  distrito,
  provincias = [],
}) {
  const [nombre, setNombre] = useState("");
  const [provinciaId, setProvinciaId] = useState("");
  const [activo, setActivo] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Cuando cambia el distrito seleccionado, inicializar valores
  useEffect(() => {
    if (distrito && open) {
      setNombre(distrito.nombre || "");
      setProvinciaId(distrito.provinciaId || "");
      setActivo(distrito.activo ?? true);
      setError("");
    }
  }, [distrito, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!nombre.trim()) return setError("El nombre es obligatorio");
    if (!provinciaId) return setError("Seleccione una provincia");
    setLoading(true);
    try {
      await ApiService.put("/Distrito/Editar", {
        distritoId: distrito.distritoId,
        nombre,
        provinciaId,
        activo,
      });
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
        <h2 className="text-xl font-bold mb-4">Editar Distrito</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Provincia</label>
            <select
              value={provinciaId}
              onChange={(e) => setProvinciaId(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione una provincia</option>
              {provincias.map((prov) => (
                <option key={prov.provinciaId} value={prov.provinciaId}>
                  {prov.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="form-input w-full"
              required
              placeholder="Ej: San Isidro"
            />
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
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
