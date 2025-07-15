import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function EditModal({ open, onClose, onSaved, dataInicial }) {
  const [subEjecutivos, setSubEjecutivos] = useState([]);
  const [form, setForm] = useState({
    subEjecutivoId: "",
    comision: "",
    notas: "",
    activo: "1",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && dataInicial) {
      cargarSubEjecutivos();
      setForm({
        subEjecutivoId: dataInicial.idSubEjecutivo || "",
        comision: dataInicial.comision || "",
        notas: dataInicial.notas || "",
        activo: dataInicial.activo ? "1" : "0",
      });
      setError("");
    }
  }, [open, dataInicial]);

  async function cargarSubEjecutivos() {
    const { data } = await ApiService.get("/Trabajador/ObtenerComerciales");
    setSubEjecutivos(data);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.subEjecutivoId || !form.comision) {
      setError("Complete todos los campos obligatorios.");
      return;
    }
    setLoading(true);
    try {
      await ApiService.put("/RepartoComisiones/Editar", {
        Id: dataInicial.id,
        IdSubEjecutivo: form.subEjecutivoId,
        Comision: Number(form.comision),
        Notas: form.notas || "",
        Activo: !!form.activo,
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
      <div className="bg-white rounded-xl p-6 max-w-md w-full relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar Reparto</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Sub-Ejecutivo *
            </label>
            <select
              name="subEjecutivoId"
              value={form.subEjecutivoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccionar Sub-Ejecutivo</option>
              {subEjecutivos.map((se) => (
                <option key={se.id} value={se.id}>
                  {se.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Comisión *</label>
            <input
              type="number"
              name="comision"
              value={form.comision}
              onChange={handleChange}
              className="form-input w-full"
              min="0"
              step="0.01"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notas</label>
            <input
              type="text"
              name="notas"
              value={form.notas}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Activo *</label>
            <select
              name="activo"
              value={form.activo}
              onChange={handleChange}
              className="form-select w-full"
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
              className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-60"
            >
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
