import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function EditFormatoModal({ open, onClose, formato, onSave }) {
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [activo, setActivo] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (formato) {
      setCodigo(formato.codigo || "");
      setNombre(formato.nombre || "");
      setDescripcion(formato.descripcion || "");
      setActivo(formato.activo ?? true);
    }
  }, [formato]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formato) return;
    setLoading(true);
    setError("");
    try {
      debugger;
      await ApiService.put("/FormatoAdjunto/Editar", {
        idFormato: formato.idFormato,
        codigo,
        nombre,
        descripcion,
        activo,
      });
      onSave();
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
        <h2 className="text-xl font-bold mb-4">Editar Formato</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Código</label>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Descripción
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="form-input w-full"
              rows={3}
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
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
