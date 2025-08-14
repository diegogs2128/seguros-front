import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function CreateVersionModal({ open, onClose, onSaved, idFormato }) {
  const [version, setVersion] = useState("");
  const [plantilla, setPlantilla] = useState(null);
  const [esVigente, setEsVigente] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!version.trim()) {
      setError("La versión es obligatoria");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("idFormato", idFormato);
      fd.append("version", version);
      fd.append("esVigente", esVigente);
      if (plantilla) fd.append("Plantilla", plantilla);
      await ApiService.post("/FormatoVersion/Crear", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setVersion("");
      setPlantilla(null);
      setEsVigente(false);
      onSaved();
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
        <h2 className="text-xl font-bold mb-4">Nueva Versión</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Versión</label>
            <input
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Plantilla</label>
            <input
              type="file"
              accept=".xls,.xlsx"
              onChange={(e) => setPlantilla(e.target.files[0])}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={esVigente}
                onChange={() => setEsVigente((v) => !v)}
                className="form-checkbox"
              />
              <span className="ml-2">Vigente</span>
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

