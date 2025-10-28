import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";

export default function EditSituacionEventoModal({
  open,
  situacion,
  onClose,
  onSaved,
}) {
  const [nombre, setNombre] = useState("");
  const [activo, setActivo] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (situacion && open) {
      setNombre(situacion.nombre || "");
      setActivo(Boolean(situacion.activo));
      setError("");
    }
  }, [situacion, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!situacion) return;
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await ApiService.put("/SiniestroSituacionEvento/Editar", {
        situacionEventoId: situacion.situacionEventoId,
        nombre: nombre.trim(),
        activo,
      });
      onSaved?.();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Error al actualizar la situación"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    setError("");
    onClose?.();
  };

  if (!open || !situacion) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={handleClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar situación</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              className="form-input w-full"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="situacion-activo"
              type="checkbox"
              className="form-checkbox h-4 w-4"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
            />
            <label
              htmlFor="situacion-activo"
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              Activo
            </label>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
