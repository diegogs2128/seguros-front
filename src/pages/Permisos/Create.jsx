import React, { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function NuevoPermisoModal({ open, onClose, onSaved }) {
  const [opciones, setOpciones] = useState([]);
  const [acciones, setAcciones] = useState([]);
  const [opcionId, setOpcionId] = useState("");
  const [accionId, setAccionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    try {
      const [optRes, actRes] = await Promise.all([
        ApiService.get("/Opcion"),
        ApiService.get("/Accion"),
      ]);
      setOpciones(optRes.data);
      setAcciones(actRes.data);
    } catch (err) {
      setError("Error al cargar datos");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!opcionId || !accionId) {
      setError("Seleccione la opción y acción");
      return;
    }
    setLoading(true);
    try {
      await ApiService.post("/Permiso/Crear", { opcionId, accionId });
      setOpcionId("");
      setAccionId("");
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
        <h2 className="text-xl font-bold mb-4">Nuevo Permiso</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Opción</label>
            <select
              value={opcionId}
              onChange={(e) => setOpcionId(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {opciones.map((opt) => (
                <option key={opt.opcionId} value={opt.opcionId}>
                  {opt.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Acción</label>
            <select
              value={accionId}
              onChange={(e) => setAccionId(e.target.value)}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {acciones.map((act) => (
                <option key={act.accionId} value={act.accionId}>
                  {act.nombre}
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

