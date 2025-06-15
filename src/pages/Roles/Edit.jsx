import React, { useState } from "react";

export default function EditRolModal({ open, ramo, onClose, onSave }) {
  const [nombre, setNombre] = useState(ramo?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(ramo?.descripcion ?? "");
  const [activo, setActivo] = useState(ramo?.activo ?? true);
  const [error, setError] = useState("");

  React.useEffect(() => {
    setNombre(ramo?.nombre ?? "");
    setDescripcion(ramo?.descripcion ?? "");
    setActivo(ramo?.activo ?? true);
    setError("");
  }, [ramo, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await onSave({
        id: ramo.id,
        nombre,
        descripcion,
        activo,
      });
    } catch (err) {
      setError(err.message || "Error al guardar");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md relative">
        <h2 className="text-xl font-bold mb-4">Editar ramo</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Descripción
            </label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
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
              className="px-4 py-2 rounded bg-gray-200"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white font-semibold"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
