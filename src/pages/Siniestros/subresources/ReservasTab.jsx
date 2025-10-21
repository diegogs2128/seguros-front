import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowsRightLeftIcon,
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
import ReservaMovimientosModal from "./ReservaMovimientosModal";

export default function ReservasTab({ siniestroId, onUpdated }) {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [movimientosOpen, setMovimientosOpen] = useState(false);
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [monedas, setMonedas] = useState([]);
  const [coberturas, setCoberturas] = useState([]);

  useEffect(() => {
    cargarMonedas();
  }, []);

  useEffect(() => {
    if (!siniestroId) return;
    fetchReservas();
    cargarCoberturas();
  }, [siniestroId]);

  function buildForm(reserva) {
    if (!reserva) {
      return {
        concepto: "",
        coberturaId: "",
        monedaId: "",
        importe: "",
        fechaReserva: toInputDateTime(new Date().toISOString()),
        observacion: "",
      };
    }
    return {
      concepto: reserva?.concepto ?? reserva?.Concepto ?? "",
      coberturaId:
        reserva?.siniestroCoberturaId ?? reserva?.SiniestroCoberturaId ?? "",
      monedaId: reserva?.monedaId ?? reserva?.MonedaId ?? "",
      importe: reserva?.importeReserva ?? reserva?.ImporteReserva ?? "",
      fechaReserva: toInputDateTime(
        reserva?.fechaReserva ?? reserva?.FechaReserva
      ),
      observacion: reserva?.observacion ?? reserva?.Observacion ?? "",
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

  const cargarCoberturas = async () => {
    try {
      const response = await ApiService.get("/SiniestroCobertura", {
        siniestroId,
        pageSize: 200,
      });
      setCoberturas(
        extractItems(response).map((item) => ({
          id:
            item?.siniestroCoberturaId ??
            item?.SiniestroCoberturaId ??
            item?.id ??
            item?.Id,
          nombre:
            item?.nombreCobertura ??
            item?.NombreCobertura ??
            item?.cobertura ??
            "Cobertura",
        }))
      );
    } catch (err) {
      console.error("No se pudieron cargar las coberturas", err);
      setCoberturas([]);
    }
  };

  const fetchReservas = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroFinanciero/Reservas", {
        siniestroId,
        pageSize: 200,
      });
      setReservas(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo reservas", err);
      setReservas([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (reserva) => {
    const id =
      reserva?.siniestroReservaId ??
      reserva?.SiniestroReservaId ??
      reserva?.id ??
      reserva?.Id;
    setEditingId(id);
    setForm(buildForm(reserva));
    setError("");
    setModalOpen(true);
  };

  const openMovimientos = (reserva) => {
    setReservaSeleccionada(reserva);
    setMovimientosOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.concepto || !form.monedaId || !form.importe) {
      setError("Complete los campos obligatorios");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      SiniestroCoberturaId: toNumberOrNull(form.coberturaId),
      Concepto: form.concepto,
      MonedaId: toNumberOrNull(form.monedaId),
      ImporteReserva: toDecimalOrNull(form.importe),
      FechaReserva: toDateTimeValue(form.fechaReserva),
      Observacion: form.observacion || null,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroFinanciero/Reservas/${editingId}`, {
          ...payload,
          SiniestroReservaId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroFinanciero/Reservas", payload);
      }
      setModalOpen(false);
      fetchReservas();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando reserva", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la reserva. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (reserva) => {
    const id =
      reserva?.siniestroReservaId ??
      reserva?.SiniestroReservaId ??
      reserva?.id ??
      reserva?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar la reserva seleccionada?")) return;
    try {
      await ApiService.delete(`/SiniestroFinanciero/Reservas/${id}`);
      fetchReservas();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando reserva", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar la reserva. Intente nuevamente"
      );
    }
  };

  const getMonedaNombre = (id) =>
    monedas.find((moneda) => moneda.id === Number(id))?.nombre || "-";

  const getCoberturaNombre = (id) =>
    coberturas.find((cobertura) => cobertura.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Reservas
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Registrar reserva
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Concepto
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Importe
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Moneda
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Cobertura
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha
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
                  Cargando reservas...
                </td>
              </tr>
            ) : reservas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  No hay reservas registradas.
                </td>
              </tr>
            ) : (
              reservas.map((reserva) => {
                const id =
                  reserva?.siniestroReservaId ??
                  reserva?.SiniestroReservaId ??
                  reserva?.id ??
                  reserva?.Id;
                const monedaId = reserva?.monedaId ?? reserva?.MonedaId;
                const coberturaId =
                  reserva?.siniestroCoberturaId ?? reserva?.SiniestroCoberturaId;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {reserva?.concepto ?? reserva?.Concepto ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {reserva?.importeReserva ?? reserva?.ImporteReserva ?? "-"}
                    </td>
                    <td className="px-4 py-2">{getMonedaNombre(monedaId)}</td>
                    <td className="px-4 py-2">{getCoberturaNombre(coberturaId)}</td>
                    <td className="px-4 py-2">
                      {formatDateTime(reserva?.fechaReserva ?? reserva?.FechaReserva)}
                    </td>
                    <td className="px-4 py-2">
                      {reserva?.observacion ?? reserva?.Observacion ?? "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-emerald-100 text-emerald-600"
                        title="Movimientos"
                        onClick={() => openMovimientos(reserva)}
                      >
                        <ArrowsRightLeftIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar reserva"
                        onClick={() => openEdit(reserva)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar reserva"
                        onClick={() => handleDelete(reserva)}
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
        title={editingId ? "Editar reserva" : "Registrar reserva"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Concepto *</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.concepto}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, concepto: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cobertura</label>
              <select
                className="form-select w-full"
                value={form.coberturaId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, coberturaId: e.target.value }))
                }
              >
                <option value="">Sin asociar</option>
                {coberturas.map((cobertura) => (
                  <option key={cobertura.id} value={cobertura.id}>
                    {cobertura.nombre}
                  </option>
                ))}
              </select>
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
              <label className="block text-sm font-medium mb-1">Fecha reserva</label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaReserva}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaReserva: e.target.value,
                  }))
                }
                max="9999-12-31T23:59"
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

      <ReservaMovimientosModal
        open={movimientosOpen}
        reserva={reservaSeleccionada}
        onClose={() => setMovimientosOpen(false)}
        onSaved={fetchReservas}
      />
    </div>
  );
}
