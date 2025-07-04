import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function CreateComisionModal({ open, onClose, onSaved }) {
  const [companias, setCompanias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({
    companiaId: "",
    productoId: "",
    comision: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    cargarCompanias();
    cargarProductos();
    setForm({ companiaId: "", productoId: "", comision: "", activo: "1" });
    setError("");
  }, [open]);
  async function cargarCompanias() {
    const { data } = await ApiService.get("/Compania/Obtener");
    setCompanias(data);
  }
  async function cargarProductos() {
    const { data } = await ApiService.get("/Producto/Obtener");
    setProductos(data);
  }
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.companiaId || !form.productoId || !form.comision) {
      setError("Todos los campos son obligatorios");
      return;
    }
    setLoading(true);
    try {
      debugger;
      await ApiService.post("/CampaniaComision/Crear", {
        Id: Number(form.companiaId),
        IdProducto: Number(form.productoId),
        IdCompania: Number(form.companiaId),
        Comision: Number(form.comision),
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
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Registrar Comisión</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Compañía *</label>
            <select
              name="companiaId"
              value={form.companiaId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccionar Compañía</option>
              {companias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razonSocial}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Producto *</label>
            <select
              name="productoId"
              value={form.productoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccionar Producto</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombreProducto}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Comisión *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              name="comision"
              value={form.comision}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex justify-end gap-2 mt-4">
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
