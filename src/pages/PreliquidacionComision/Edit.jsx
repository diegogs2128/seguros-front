import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function Edit({ open, onClose, onSaved, dataInicial }) {
  const [companias, setCompanias] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [monedas, setMonedas] = useState([]);
  const [estados, setEstados] = useState([]);

  const [form, setForm] = useState({
    codigo: "",
    descripcion: "",
    fechaEmision: "",
    companiaId: "",
    tipoId: "",
    monedaId: "",
    importe: "",
    estadoId: "",
    fechaPago: "",
    activo: "1",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      cargarDatos();
    }
  }, [open]);

  useEffect(() => {
    if (open && dataInicial) {
      debugger;
      setForm({
        codigo: dataInicial.codigo || "",
        descripcion: dataInicial.descripcion || "",
        fechaEmision: dataInicial.fechaEmision
          ? dataInicial.fechaEmision.split("T")[0]
          : "",
        companiaId: dataInicial.companiaId
          ? String(dataInicial.companiaId)
          : "",
        tipoId: dataInicial.tipoId ? String(dataInicial.tipoId) : "",
        monedaId: dataInicial.monedaId ? String(dataInicial.monedaId) : "",
        importe: dataInicial.importe,
        estadoId: dataInicial.estadoId ? String(dataInicial.estadoId) : "",
        fechaPago: dataInicial.fechaPago
          ? dataInicial.fechaPago.split("T")[0]
          : "",
        activo: dataInicial.activo ? "1" : "0",
      });
      setError("");
    }
  }, [open, dataInicial]);

  async function cargarDatos() {
    const [c, t, m, e] = await Promise.all([
      ApiService.get("/Compania/Obtener"),
      ApiService.get("/PreliquidacionTipo/Obtener"),
      ApiService.get("/Moneda/Obtener"),
      ApiService.get("/PreliquidacionEstado/Obtener"),
    ]);
    setCompanias(c.data || c);
    setTipos(t.data || t);
    setMonedas(m.data || m);
    setEstados(e.data || e);
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await ApiService.put("/PreliquidacionComision/Editar", {
        Id: dataInicial.id,
        Codigo: form.codigo,
        Descripcion: form.descripcion || null,
        FechaEmision: form.fechaEmision,
        CompaniaId: Number(form.companiaId),
        TipoId: Number(form.tipoId) || null,
        MonedaId: Number(form.monedaId) || null,
        Importe: Number(form.importe) || 0,
        EstadoId: Number(form.estadoId) || null,
        FechaPago: form.fechaPago || null,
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
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-lg relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar Preliquidación</h2>
        <form
          onSubmit={handleSubmit}
          className="space-y-4 max-h-[80vh] overflow-y-auto pr-2"
        >
          <div>
            <label className="block text-sm font-medium mb-1">Código *</label>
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
            <label className="block text-sm font-medium mb-1">
              Descripción
            </label>
            <input
              type="text"
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha emisión *
            </label>
            <input
              type="date"
              name="fechaEmision"
              value={form.fechaEmision}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>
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
            <label className="block text-sm font-medium mb-1">Tipo</label>
            <select
              name="tipoId"
              value={form.tipoId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione tipo</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Moneda</label>
            <select
              name="monedaId"
              value={form.monedaId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione moneda</option>
              {monedas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Importe</label>
            <input
              type="number"
              step="0.01"
              name="importe"
              value={form.importe}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Estado</label>
            <select
              name="estadoId"
              value={form.estadoId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione estado</option>
              {estados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fecha pago</label>
            <input
              type="date"
              name="fechaPago"
              value={form.fechaPago}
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
