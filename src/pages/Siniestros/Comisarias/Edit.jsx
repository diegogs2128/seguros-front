import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";

export default function EditComisariaModal({
  open,
  distritos = [],
  comisaria,
  onClose,
  onSaved,
}) {
  const [distritoId, setDistritoId] = useState("");
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && comisaria) {
      setDistritoId(String(comisaria.distritoId || ""));
      setNombre(comisaria.nombre || "");
      setDireccion(comisaria.direccion || "");
      setTelefono(comisaria.telefono || "");
      setError("");
    }
  }, [open, comisaria]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comisaria) return;
    if (!distritoId) {
      setError("El distrito es obligatorio");
      return;
    }
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await ApiService.put("/SiniestroComisaria/Editar", {
        comisariaId: comisaria.comisariaId,
        distritoId: Number(distritoId),
        nombre: nombre.trim(),
        direccion: direccion.trim() || null,
        telefono: telefono.trim() || null,
      });
      onSaved?.();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Error al actualizar la comisaría"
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

  if (!open || !comisaria) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={handleClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar comisaría</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Distrito</label>
            <select
              className="form-select w-full"
              value={distritoId}
              onChange={(e) => setDistritoId(e.target.value)}
            >
              <option value="">Selecciona un distrito</option>
              {distritos.map((distrito) => (
                <option key={distrito.distritoId} value={distrito.distritoId}>
                  {distrito.nombre}
                </option>
              ))}
            </select>
          </div>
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
          <div>
            <label className="block text-sm font-medium mb-1">Dirección</label>
            <input
              type="text"
              className="form-input w-full"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input
              type="text"
              className="form-input w-full"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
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
