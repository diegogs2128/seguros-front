import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import { iconMap } from "../../utils/iconMap";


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
  const [opciones, setOpciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOpciones = async () => {
      try {
        const res = await ApiService.get("/Opcion", { page: 1, pageSize: 1000 });
        setOpciones(res.data || []);
      } catch {
        setOpciones([]);
      }
    };
    fetchOpciones();
  }, []);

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

            <div className="flex items-center gap-2">
              <select
                name="icono"
                value={form.icono}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Sin icono</option>
                {Object.keys(iconMap).map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
              {form.icono && (
                React.createElement(iconMap[form.icono], {
                  className: "w-6 h-6 text-gray-600",
                })
              )}
            </div>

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
            <select
              name="idPadre"
              value={form.idPadre}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Sin padre</option>
              {opciones.map((op) => (
                <option key={op.opcionId} value={op.opcionId}>
                  {op.nombre}
                </option>
              ))}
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

