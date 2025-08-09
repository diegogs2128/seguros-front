import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function NuevaOpcionModal({ open, onClose, onSaved }) {
  const [form, setForm] = useState({
    nombre: "",
    codigo: "",
    ruta: "",
    icono: "",
    esBoton: false,
    orden: 0,
    idPadre: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombre.trim() || !form.codigo.trim()) {
      setError("Nombre y código son obligatorios");
      return;
    }
    setLoading(true);
    try {
      await ApiService.post("/Opcion/Crear", {
        nombre: form.nombre,
        codigo: form.codigo,
        ruta: form.ruta,
        icono: form.icono,
        esBoton: form.esBoton,
        orden: Number(form.orden) || 0,
        idPadre: form.idPadre ? Number(form.idPadre) : null,
      });
      setForm({ nombre: "", codigo: "", ruta: "", icono: "", esBoton: false, orden: 0, idPadre: "" });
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
        <h2 className="text-xl font-bold mb-4">Nueva Opción</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Código</label>
            <input
              type="text"
              name="codigo"
              value={form.codigo}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ruta</label>
            <input
              type="text"
              name="ruta"
              value={form.ruta}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Icono</label>
            <input
              type="text"
              name="icono"
              value={form.icono}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              name="esBoton"
              checked={form.esBoton}
              onChange={handleChange}
              className="form-checkbox"
            />
            <span className="ml-2">Es botón</span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Orden</label>
            <input
              type="number"
              name="orden"
              value={form.orden}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Id Padre</label>
            <input
              type="number"
              name="idPadre"
              value={form.idPadre}
              onChange={handleChange}
              className="form-input w-full"
            />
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

