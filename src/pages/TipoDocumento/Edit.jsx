import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function EditTipoDocumentoModal({
  open,
  onClose,
  onSaved,
  tipoDocumento,
}) {
  const [nombre, setNombre] = useState("");
  const [activo, setActivo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (tipoDocumento && open) {
      setNombre(tipoDocumento.nombre || "");
      setActivo(tipoDocumento?.activo ?? true);
      setError("");
    }
  }, [tipoDocumento, open]);

  const handleSubmit = async (e) => {
    debugger;
    e.preventDefault();
    setError("");
    if (!nombre.trim()) return setError("El nombre es obligatorio");
    setLoading(true);
    try {
      await ApiService.put("/TipoDocumento/Editar", {
        id: tipoDocumento.id,
        nombre,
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
        <h2 className="text-xl font-bold mb-4">Editar Tipo de Documento</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="form-input w-full"
              placeholder="Nombre del tipo de documento"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Estado</label>
            <select
              value={activo ? "1" : "0"}
              onChange={(e) => setActivo(e.target.value === "1")}
              className="form-select w-full border border-slate-300 rounded-lg px-3 py-2"
            >
              <option value="1">Activo</option>
              <option value="0">Inactivo</option>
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
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
