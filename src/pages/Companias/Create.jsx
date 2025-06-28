import React, { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

export default function CreateCompania({ open, onClose, onSaved }) {
  const [form, setForm] = useState({ razonSocial: "", ruc: "", codigo: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = name === "ruc" ? value.slice(0, 11) : value;

    setForm((f) => ({
      ...f,
      [name]: newValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.razonSocial || !form.ruc) {
      setError("Razón social y RUC son obligatorios");
      return;
    }
    setLoading(true);
    try {
      await ApiService.post("/Compania/Crear", {
        RazonSocial: form.razonSocial,
        Ruc: form.ruc,
        Codigo: form.codigo || "",
      });
      setForm({ razonSocial: "", ruc: "", codigo: "" });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Error al crear compañía");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Nueva Compañía</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Razón Social *
            </label>
            <input
              type="text"
              name="razonSocial"
              value={form.razonSocial}
              onChange={handleChange}
              className="form-input w-full"
              required
              placeholder="Ingrese razón social"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">RUC *</label>
            <input
              type="text"
              name="ruc"
              value={form.ruc}
              onChange={handleChange}
              className="form-input w-full"
              required
              placeholder="Ingrese número de documento"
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
              placeholder="Ingrese código"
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
