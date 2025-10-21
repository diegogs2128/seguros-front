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
  toDateTimeValue,
  toInputDateTime,
  formatDateTime,
} from "../utils";
import Modal from "./Modal";

export default function RecuperosTab({ siniestroId, onUpdated }) {
  const [recuperos, setRecuperos] = useState([]);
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
    fetchRecuperos();
  }, [siniestroId]);

  function buildForm(recupero) {
    if (!recupero) {
      return {
        tipo: "",
        monedaId: "",
        importe: "",
        fechaRecupero: toInputDateTime(new Date().toISOString()),
        contraparte: "",
        observacion: "",
      };
    }
    return {
      tipo: recupero?.tipo ?? recupero?.Tipo ?? "",
      monedaId: recupero?.monedaId ?? recupero?.MonedaId ?? "",
      importe: recupero?.importe ?? recupero?.Importe ?? "",
      fechaRecupero: toInputDateTime(
        recupero?.fechaRecupero ?? recupero?.FechaRecupero
      ),
      contraparte: recupero?.contraparte ?? recupero?.Contraparte ?? "",
      observacion: recupero?.observacion ?? recupero?.Observacion ?? "",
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

  const fetchRecuperos = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroFinanciero/Recuperos", {
        siniestroId,
        pageSize: 200,
      });
      setRecuperos(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo recuperos", err);
      setRecuperos([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (recupero) => {
    const id =
      recupero?.siniestroRecuperoId ??
      recupero?.SiniestroRecuperoId ??
      recupero?.id ??
      recupero?.Id;
    setEditingId(id);
    setForm(buildForm(recupero));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.tipo || !form.monedaId || !form.importe) {
      setError("Complete los campos obligatorios");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      Tipo: form.tipo,
      MonedaId: toNumberOrNull(form.monedaId),
      Importe: toDecimalOrNull(form.importe),
      FechaRecupero: toDateTimeValue(form.fechaRecupero),
      Contraparte: form.contraparte || null,
      Observacion: form.observacion || null,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroFinanciero/Recuperos/${editingId}`, {
          ...payload,
          SiniestroRecuperoId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroFinanciero/Recuperos", payload);
      }
      setModalOpen(false);
      fetchRecuperos();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando recupero", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar el recupero. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (recupero) => {
    const id =
      recupero?.siniestroRecuperoId ??
      recupero?.SiniestroRecuperoId ??
      recupero?.id ??
      recupero?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar el recupero seleccionado?")) return;
    try {
      await ApiService.delete(`/SiniestroFinanciero/Recuperos/${id}`);
      fetchRecuperos();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando recupero", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el recupero. Intente nuevamente"
      );
    }
  };

  const getMonedaNombre = (id) =>
    monedas.find((moneda) => moneda.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Recuperos
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Registrar recupero
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Tipo
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Importe
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Moneda
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Contraparte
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
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Cargando recuperos...
                </td>
              </tr>
            ) : recuperos.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  No hay recuperos registrados.
                </td>
              </tr>
            ) : (
              recuperos.map((recupero) => {
                const id =
                  recupero?.siniestroRecuperoId ??
                  recupero?.SiniestroRecuperoId ??
                  recupero?.id ??
                  recupero?.Id;
                const monedaId = recupero?.monedaId ?? recupero?.MonedaId;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {recupero?.tipo ?? recupero?.Tipo ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {recupero?.importe ?? recupero?.Importe ?? "-"}
                    </td>
                    <td className="px-4 py-2">{getMonedaNombre(monedaId)}</td>
                    <td className="px-4 py-2">
                      {formatDateTime(
                        recupero?.fechaRecupero ?? recupero?.FechaRecupero
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {recupero?.contraparte ?? recupero?.Contraparte ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {recupero?.observacion ?? recupero?.Observacion ?? "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar recupero"
                        onClick={() => openEdit(recupero)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar recupero"
                        onClick={() => handleDelete(recupero)}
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
        title={editingId ? "Editar recupero" : "Registrar recupero"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tipo *</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.tipo}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tipo: e.target.value }))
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
              <label className="block text-sm font-medium mb-1">Importe *</label>
              <input
                type="number"
                step="0.01"
                className="form-input w-full"
                value={form.importe}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, importe: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fecha</label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaRecupero}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaRecupero: e.target.value,
                  }))
                }
                max="9999-12-31T23:59"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contraparte</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.contraparte}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contraparte: e.target.value }))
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
