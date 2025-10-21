import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import {
  extractItems,
  normalizeCatalog,
  toNumberOrNull,
  toDecimalOrNull,
} from "../utils";
import Modal from "./Modal";

export default function CoberturasTab({ siniestroId, onUpdated }) {
  const [coberturas, setCoberturas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [monedas, setMonedas] = useState([]);

  useEffect(() => {
    cargarMonedas();
  }, []);

  useEffect(() => {
    if (!siniestroId) return;
    fetchCoberturas();
  }, [siniestroId]);

  function buildForm(cobertura) {
    if (!cobertura) {
      return {
        nombreCobertura: "",
        limiteAsegurado: "",
        monedaId: "",
        deducibleMonto: "",
        deduciblePorcentaje: "",
        observacion: "",
      };
    }
    return {
      nombreCobertura:
        cobertura?.nombreCobertura ??
        cobertura?.NombreCobertura ??
        cobertura?.cobertura ??
        "",
      limiteAsegurado:
        cobertura?.limiteAsegurado ??
        cobertura?.LimiteAsegurado ??
        "",
      monedaId:
        cobertura?.monedaId ?? cobertura?.MonedaId ?? cobertura?.moneda?.id ?? "",
      deducibleMonto:
        cobertura?.deducibleMonto ?? cobertura?.DeducibleMonto ?? "",
      deduciblePorcentaje:
        cobertura?.deduciblePorcentaje ??
        cobertura?.DeduciblePorcentaje ??
        "",
      observacion: cobertura?.observacion ?? cobertura?.Observacion ?? "",
    };
  }

  const cargarMonedas = async () => {
    try {
      const response = await ApiService.get("/Moneda/Obtener");
      setMonedas(normalizeCatalog(extractItems(response)));
    } catch (err) {
      console.error("No se pudieron cargar las monedas", err);
      setMonedas([]);
    }
  };

  const fetchCoberturas = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroCobertura", {
        siniestroId,
        pageSize: 200,
      });
      setCoberturas(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo coberturas", err);
      setCoberturas([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (cobertura) => {
    const id =
      cobertura?.siniestroCoberturaId ??
      cobertura?.SiniestroCoberturaId ??
      cobertura?.id ??
      cobertura?.Id;
    setEditingId(id);
    setForm(buildForm(cobertura));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombreCobertura || !form.limiteAsegurado || !form.monedaId) {
      setError("Complete los campos obligatorios");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      NombreCobertura: form.nombreCobertura,
      LimiteAsegurado: toDecimalOrNull(form.limiteAsegurado),
      MonedaId: toNumberOrNull(form.monedaId),
      DeducibleMonto: toDecimalOrNull(form.deducibleMonto),
      DeduciblePorcentaje: toDecimalOrNull(form.deduciblePorcentaje),
      Observacion: form.observacion || null,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroCobertura/${editingId}`, {
          ...payload,
          SiniestroCoberturaId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroCobertura", payload);
      }
      setModalOpen(false);
      fetchCoberturas();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando cobertura", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la cobertura. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (cobertura) => {
    const id =
      cobertura?.siniestroCoberturaId ??
      cobertura?.SiniestroCoberturaId ??
      cobertura?.id ??
      cobertura?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar la cobertura seleccionada?")) return;
    try {
      await ApiService.delete(`/SiniestroCobertura/${id}`);
      fetchCoberturas();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando cobertura", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar la cobertura. Intente nuevamente"
      );
    }
  };

  const getMonedaNombre = (id) =>
    monedas.find((moneda) => moneda.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Coberturas
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Añadir cobertura
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Cobertura
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Límite asegurado
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Moneda
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Deducible
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Observación
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Cargando coberturas...
                </td>
              </tr>
            ) : coberturas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  No hay coberturas registradas.
                </td>
              </tr>
            ) : (
              coberturas.map((cobertura) => {
                const id =
                  cobertura?.siniestroCoberturaId ??
                  cobertura?.SiniestroCoberturaId ??
                  cobertura?.id ??
                  cobertura?.Id;
                const monedaId =
                  cobertura?.monedaId ??
                  cobertura?.MonedaId ??
                  cobertura?.moneda?.monedaId ??
                  cobertura?.moneda?.Id;
                const dedMonto =
                  cobertura?.deducibleMonto ?? cobertura?.DeducibleMonto;
                const dedPorcentaje =
                  cobertura?.deduciblePorcentaje ??
                  cobertura?.DeduciblePorcentaje;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {cobertura?.nombreCobertura ??
                        cobertura?.NombreCobertura ??
                        "-"}
                    </td>
                    <td className="px-4 py-2">
                      {cobertura?.limiteAsegurado ??
                        cobertura?.LimiteAsegurado ??
                        "-"}
                    </td>
                    <td className="px-4 py-2">{getMonedaNombre(monedaId)}</td>
                    <td className="px-4 py-2">
                      {dedMonto ?? "-"}
                      {dedPorcentaje != null && dedPorcentaje !== ""
                        ? ` / ${dedPorcentaje}%`
                        : ""}
                    </td>
                    <td className="px-4 py-2">
                      {cobertura?.observacion ?? cobertura?.Observacion ?? "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar cobertura"
                        onClick={() => openEdit(cobertura)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar cobertura"
                        onClick={() => handleDelete(cobertura)}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Editar cobertura" : "Registrar cobertura"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Nombre cobertura *
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.nombreCobertura}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nombreCobertura: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Límite asegurado *
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input w-full"
                value={form.limiteAsegurado}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    limiteAsegurado: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Moneda *</label>
              <select
                className="form-select w-full"
                value={form.monedaId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, monedaId: e.target.value }))
                }
                required
              >
                <option value="">Seleccione</option>
                {monedas.map((moneda) => (
                  <option key={moneda.id} value={moneda.id}>
                    {moneda.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Deducible monto
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input w-full"
                value={form.deducibleMonto}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    deducibleMonto: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Deducible %
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input w-full"
                value={form.deduciblePorcentaje}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    deduciblePorcentaje: e.target.value,
                  }))
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Observación</label>
              <textarea
                className="form-textarea w-full"
                rows={3}
                value={form.observacion}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, observacion: e.target.value }))
                }
              />
            </div>
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
