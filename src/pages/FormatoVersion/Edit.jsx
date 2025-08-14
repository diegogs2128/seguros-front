import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function EditVersionModal({ open, onClose, version, onSave }) {
  const [versionTxt, setVersionTxt] = useState("");
  const [plantillaUrl, setPlantillaUrl] = useState("");
  const [plantilla, setPlantilla] = useState(null);
  const [esVigente, setEsVigente] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (version) {
      setVersionTxt(version.version || "");
      setPlantillaUrl(version.plantillaUrl || "");
      setPlantilla(null);
      setEsVigente(version.esVigente || false);
    }
  }, [version]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!version) return;
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("idFormatoVersion", version.idFormatoVersion);
      fd.append("idFormato", version.idFormato);
      fd.append("version", versionTxt);
      fd.append("esVigente", esVigente);
      if (plantilla) {
        fd.append("Plantilla", plantilla);
      } else {
        fd.append("plantillaUrl", plantillaUrl);
      }
      await ApiService.put("/FormatoVersion/Editar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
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
        <h2 className="text-xl font-bold mb-4">Editar Versión</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Versión</label>
            <input
              type="text"
              value={versionTxt}
              onChange={(e) => setVersionTxt(e.target.value)}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Plantilla</label>
            {plantillaUrl && (
              <a
                href={plantillaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 text-sm underline"
              >
                Descargar actual
              </a>
            )}
            <input
              type="file"
              accept=".xls,.xlsx"
              onChange={(e) => setPlantilla(e.target.files[0])}
              className="form-input w-full mt-2"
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

