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

export default function PagosTab({ siniestroId, onUpdated }) {
  const [pagos, setPagos] = useState([]);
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
    fetchPagos();
  }, [siniestroId]);

  function buildForm(pago) {
    if (!pago) {
      return {
        beneficiarioTipo: "",
        beneficiarioNombre: "",
        documentoIdentidad: "",
        monedaId: "",
        importe: "",
        fechaOrdenPago: toInputDateTime(new Date().toISOString()),
        formaPagoId: "",
        estado: "",
        numeroComprobante: "",
        observacion: "",
        fechaPagoReal: "",
      };
    }
    return {
      beneficiarioTipo:
        pago?.beneficiarioTipo ?? pago?.BeneficiarioTipo ?? "",
      beneficiarioNombre:
        pago?.beneficiarioNombre ?? pago?.BeneficiarioNombre ?? "",
      documentoIdentidad:
        pago?.documentoIdentidad ?? pago?.DocumentoIdentidad ?? "",
      monedaId: pago?.monedaId ?? pago?.MonedaId ?? "",
      importe: pago?.importe ?? pago?.Importe ?? "",
      fechaOrdenPago: toInputDateTime(
        pago?.fechaOrdenPago ?? pago?.FechaOrdenPago
      ),
      formaPagoId: pago?.formaPagoId ?? pago?.FormaPagoId ?? "",
      estado: pago?.estado ?? pago?.Estado ?? "",
      numeroComprobante:
        pago?.numeroComprobante ?? pago?.NumeroComprobante ?? "",
      observacion: pago?.observacion ?? pago?.Observacion ?? "",
      fechaPagoReal: toInputDateTime(
        pago?.fechaPagoReal ?? pago?.FechaPagoReal
      ),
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

  const fetchPagos = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroFinanciero/Pagos", {
        siniestroId,
        pageSize: 200,
      });
      setPagos(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo pagos", err);
      setPagos([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (pago) => {
    const id =
      pago?.siniestroPagoId ?? pago?.SiniestroPagoId ?? pago?.id ?? pago?.Id;
    setEditingId(id);
    setForm(buildForm(pago));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.beneficiarioNombre || !form.monedaId || !form.importe) {
      setError("Complete los campos obligatorios");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      BeneficiarioTipo: form.beneficiarioTipo || null,
      BeneficiarioNombre: form.beneficiarioNombre,
      DocumentoIdentidad: form.documentoIdentidad || null,
      MonedaId: toNumberOrNull(form.monedaId),
      Importe: toDecimalOrNull(form.importe),
      FechaOrdenPago: toDateTimeValue(form.fechaOrdenPago),
      FormaPagoId: toNumberOrNull(form.formaPagoId),
      Estado: form.estado || null,
      NumeroComprobante: form.numeroComprobante || null,
      Observacion: form.observacion || null,
      FechaPagoReal: toDateTimeValue(form.fechaPagoReal),
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroFinanciero/Pagos/${editingId}`, {
          ...payload,
          SiniestroPagoId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroFinanciero/Pagos", payload);
      }
      setModalOpen(false);
      fetchPagos();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando pago", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar el pago. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (pago) => {
    const id =
      pago?.siniestroPagoId ?? pago?.SiniestroPagoId ?? pago?.id ?? pago?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar el pago seleccionado?")) return;
    try {
      await ApiService.delete(`/SiniestroFinanciero/Pagos/${id}`);
      fetchPagos();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando pago", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el pago. Intente nuevamente"
      );
    }
  };

  const getMonedaNombre = (id) =>
    monedas.find((moneda) => moneda.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Pagos
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Registrar pago
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Beneficiario
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Importe
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Moneda
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Estado
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha orden
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha pago
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Cargando pagos...
                </td>
              </tr>
            ) : pagos.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  No hay pagos registrados.
                </td>
              </tr>
            ) : (
              pagos.map((pago) => {
                const id =
                  pago?.siniestroPagoId ??
                  pago?.SiniestroPagoId ??
                  pago?.id ??
                  pago?.Id;
                const monedaId = pago?.monedaId ?? pago?.MonedaId;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2">
                      <div className="font-medium text-slate-700">
                        {pago?.beneficiarioNombre ??
                          pago?.BeneficiarioNombre ??
                          "-"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {pago?.beneficiarioTipo ?? pago?.BeneficiarioTipo ?? ""}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      {pago?.importe ?? pago?.Importe ?? "-"}
                    </td>
                    <td className="px-4 py-2">{getMonedaNombre(monedaId)}</td>
                    <td className="px-4 py-2">
                      {pago?.estado ?? pago?.Estado ?? "Pendiente"}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateTime(
                        pago?.fechaOrdenPago ?? pago?.FechaOrdenPago
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateTime(
                        pago?.fechaPagoReal ?? pago?.FechaPagoReal
                      )}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar pago"
                        onClick={() => openEdit(pago)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar pago"
                        onClick={() => handleDelete(pago)}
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
        title={editingId ? "Editar pago" : "Registrar pago"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo beneficiario
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.beneficiarioTipo}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    beneficiarioTipo: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Beneficiario *
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.beneficiarioNombre}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    beneficiarioNombre: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Documento
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.documentoIdentidad}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    documentoIdentidad: e.target.value,
                  }))
                }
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
              <label className="block text-sm font-medium mb-1">
                Fecha orden de pago
              </label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaOrdenPago}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaOrdenPago: e.target.value,
                  }))
                }
                max="9999-12-31T23:59"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha pago real
              </label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaPagoReal}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaPagoReal: e.target.value,
                  }))
                }
                max="9999-12-31T23:59"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Forma de pago (ID)
              </label>
              <input
                type="number"
                className="form-input w-full"
                value={form.formaPagoId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, formaPagoId: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Estado</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.estado}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, estado: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Número comprobante
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.numeroComprobante}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    numeroComprobante: e.target.value,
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
