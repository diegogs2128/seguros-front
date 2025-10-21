import React, { useEffect, useState } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import {
  extractItems,
  toDecimalOrNull,
  toDateTimeValue,
  toInputDateTime,
  formatDateTime,
} from "../utils";
import Modal from "./Modal";

export default function ReservaMovimientosModal({
  open,
  reserva,
  onClose,
  onSaved,
}) {
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(buildForm());
    fetchMovimientos();
  }, [open, reserva]);

  function buildForm() {
    return {
      fechaMovimiento: toInputDateTime(new Date().toISOString()),
      montoDelta: "",
      motivo: "",
    };
  }

  const reservaId = () =>
    reserva?.siniestroReservaId ??
    reserva?.SiniestroReservaId ??
    reserva?.id ??
    reserva?.Id;

  const fetchMovimientos = async () => {
    if (!reservaId()) {
      setMovimientos([]);
      return;
    }
    setLoading(true);
    try {
      const response = await ApiService.get(
        `/SiniestroFinanciero/Reservas/${reservaId()}/Movimientos`
      );
      setMovimientos(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo movimientos", err);
      setMovimientos([]);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.montoDelta) {
      setError("Indique el monto del movimiento");
      return;
    }
    try {
      await ApiService.post(
        `/SiniestroFinanciero/Reservas/${reservaId()}/Movimientos`,
        {
          SiniestroReservaId: reservaId(),
          FechaMovimiento: toDateTimeValue(form.fechaMovimiento),
          MontoDelta: toDecimalOrNull(form.montoDelta),
          Motivo: form.motivo || null,
        }
      );
      setForm(buildForm());
      fetchMovimientos();
      onSaved?.();
    } catch (err) {
      console.error("Error registrando movimiento", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el movimiento. Intente nuevamente"
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Movimientos de reserva ${reservaId() ?? ""}`}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        <form className="grid grid-cols-1 md:grid-cols-4 gap-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium mb-1">Fecha</label>
            <input
              type="datetime-local"
              className="form-input w-full"
              value={form.fechaMovimiento}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, fechaMovimiento: e.target.value }))
              }
              max="9999-12-31T23:59"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Monto *</label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.montoDelta}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, montoDelta: e.target.value }))
              }
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Motivo</label>
            <input
              type="text"
              className="form-input w-full"
              value={form.motivo}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, motivo: e.target.value }))
              }
              placeholder="Descripción breve"
            />
          </div>
          {error && (
            <div className="md:col-span-4 text-sm text-red-600">{error}</div>
          )}
          <div className="md:col-span-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              <PlusIcon className="w-5 h-5" /> Registrar movimiento
            </button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                  Fecha
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                  Monto
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                  Motivo
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                    Cargando movimientos...
                  </td>
                </tr>
              ) : movimientos.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                    No hay movimientos registrados.
                  </td>
                </tr>
              ) : (
                movimientos.map((mov) => {
                  const id =
                    mov?.siniestroReservaMovimientoId ??
                    mov?.SiniestroReservaMovimientoId ??
                    mov?.id ??
                    mov?.Id;
                  return (
                    <tr key={id} className="border-t border-slate-200">
                      <td className="px-4 py-2">
                        {formatDateTime(
                          mov?.fechaMovimiento ?? mov?.FechaMovimiento
                        )}
                      </td>
                      <td className="px-4 py-2">
                        {mov?.montoDelta ?? mov?.MontoDelta ?? "-"}
                      </td>
                      <td className="px-4 py-2">
                        {mov?.motivo ?? mov?.Motivo ?? "-"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}
