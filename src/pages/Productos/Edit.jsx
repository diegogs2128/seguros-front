import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function EditProductoModal({
  open,
  onClose,
  onSaved,
  producto, // { id, idCompania, idRamo, nombreProducto, ... }
}) {
  const [ramos, setRamos] = useState([]);
  const [companias, setCompanias] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    ramoId: "",
    companiaId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");

    (async () => {
      await cargarRamos();
      await cargarCompanias();

      if (producto) {
        setForm({
          nombre: producto.nombreProducto ?? "",
          ramoId: producto.idRamo?.toString() ?? "",
          companiaId: producto.idCompania?.toString() ?? "",
        });
      }
    })();
  }, [open, producto]);

  async function cargarRamos() {
    try {
      const { data } = await ApiService.get("/Ramos/Obtener");
      setRamos(data);
    } catch (err) {
      console.error("Error cargando ramos:", err);
      setError("No se pudieron cargar los ramos.");
    }
  }

  async function cargarCompanias() {
    try {
      const { data } = await ApiService.get("/Compania/Obtener");
      setCompanias(data);
    } catch (err) {
      console.error("Error cargando compañías:", err);
      setError("No se pudieron cargar las compañías.");
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombre || !form.ramoId || !form.companiaId) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    setLoading(true);
    try {
      await ApiService.put("/Producto/Editar", {
        id: producto.id,
        nombre: form.nombre,
        idRamo: Number(form.ramoId),
        idCompania: Number(form.companiaId),
      });
      onSaved();
      onClose();
    } catch (err) {
      console.error("Error al guardar producto:", err);
      setError(err.response?.data?.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar Producto</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium mb-1">Nombre *</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>

          {/* Ramo */}
          <div>
            <label className="block text-sm font-medium mb-1">Ramo *</label>
            <select
              name="ramoId"
              value={form.ramoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {ramos.map((r) => {
                const id = r.ramoId ?? r.id;
                const nombre = r.nombre ?? r.ramoNombre;
                return (
                  <option key={id} value={id.toString()}>
                    {nombre}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Compañía */}
          <div>
            <label className="block text-sm font-medium mb-1">Compañía *</label>
            <select
              name="companiaId"
              value={form.companiaId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {companias.map((c) => {
                const id = c.companiaId ?? c.id;
                const nombre = c.razonSocial ?? c.companiaNombre;
                return (
                  <option key={id} value={id.toString()}>
                    {nombre}
                  </option>
                );
              })}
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
