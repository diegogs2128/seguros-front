import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function EditComisionModal({
  open,
  onClose,
  onSaved,
  comision,
}) {
  const [companias, setCompanias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({
    companiaId: "",
    productoId: "",
    comision: "",
    activo: "1",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    ApiService.get("/Compania/Obtener").then(({ data }) =>
      setCompanias(data || [])
    );
    ApiService.get(`/Producto/Obtener`).then(({ data }) =>
      setProductos(data || [])
    );
  }, [open]);

  useEffect(() => {
    if (open && comision) {
      setForm({
        companiaId: comision.idCompania ? String(comision.idCompania) : "",
        productoId: comision.idProducto ? String(comision.idProducto) : "",
        comision: comision.comision,
        activo: comision.activo ? "1" : "0",
      });
      setError("");
    }
  }, [open, comision]);

  // Cuando se selecciona una compañía diferente, limpiar productoId
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === "companiaId" ? { productoId: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      debugger;

      const data = {
        Id: comision.id,
        IdCompania: Number(form.companiaId) || 0,
        IdProducto: Number(form.productoId) || 0,
        Comision: Number(form.comision) || 0,
        Activo: !!form.activo,
      };
      await ApiService.put("/CampaniaComision/Editar", data);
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
        <h2 className="text-xl font-bold mb-4">Editar Comisión</h2>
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
              <option value="">Seleccione compañía</option>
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
              <option value="">Seleccione producto</option>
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
          <div>
            <label className="block text-sm font-medium mb-1">Activo *</label>
            <select
              name="activo"
              value={form.activo}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="1">Activo</option>
              <option value="0">Inactivo</option>
            </select>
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
