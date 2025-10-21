import React, { useEffect, useState } from "react";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import {
  extractItems,
  normalizeCatalog,
  toNumberOrNull,
  toDateTimeValue,
  formatDateTime,
} from "../utils";
import Modal from "./Modal";

export default function EventosTab({ siniestroId, estados = [], onUpdated }) {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fechaEvento: "",
    estadoDesdeId: "",
    estadoHastaId: "",
    comentario: "",
  });
  const [error, setError] = useState("");
  const [catalogEstados, setCatalogEstados] = useState(estados);
  const [catalogLoading, setCatalogLoading] = useState(false);

  useEffect(() => {
    setCatalogEstados(estados);
  }, [estados]);

  useEffect(() => {
    if (!siniestroId) return;
    fetchEventos();
  }, [siniestroId]);

  useEffect(() => {
    if (catalogEstados.length === 0) {
      cargarEstados();
    }
  }, [catalogEstados.length]);

  const cargarEstados = async () => {
    setCatalogLoading(true);
    try {
      const response = await ApiService.get("/SiniestroCatalogo/Estados", {
        pageSize: 200,
      });
      setCatalogEstados(normalizeCatalog(extractItems(response)));
    } catch (err) {
      console.error("No se pudieron cargar los estados", err);
      setCatalogEstados([]);
    }
    setCatalogLoading(false);
  };

  const fetchEventos = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroEvento", {
        siniestroId,
        pageSize: 200,
      });
      setEventos(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo eventos", err);
      setEventos([]);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setForm({
      fechaEvento: "",
      estadoDesdeId: "",
      estadoHastaId: "",
      comentario: "",
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fechaEvento && !form.estadoDesdeId && !form.estadoHastaId) {
      setError("Debe indicar al menos la fecha o un cambio de estado");
      return;
    }

    try {
      await ApiService.post("/SiniestroEvento", {
        SiniestroId: siniestroId,
        FechaEvento: toDateTimeValue(form.fechaEvento),
        EstadoDesdeId: toNumberOrNull(form.estadoDesdeId),
        EstadoHastaId: toNumberOrNull(form.estadoHastaId),
        Comentario: form.comentario || null,
      });
      setModalOpen(false);
      resetForm();
      fetchEventos();
      onUpdated?.();
    } catch (err) {
      console.error("Error creando evento", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el evento. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (evento) => {
    const id =
      evento?.siniestroEventoId ??
      evento?.SiniestroEventoId ??
      evento?.id ??
      evento?.Id;
    if (!id) return;
    const confirmado = window.confirm(
      "¿Eliminar el evento seleccionado? Esta acción no se puede deshacer."
    );
    if (!confirmado) return;
    try {
      await ApiService.delete(`/SiniestroEvento/${id}`);
      fetchEventos();
      onUpdated?.();
    } catch (err) {
      console.error("No se pudo eliminar el evento", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el evento. Intente nuevamente"
      );
    }
  };

  const getEstadoNombre = (id) =>
    catalogEstados.find((estado) => estado.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Eventos del siniestro
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
        >
          <PlusIcon className="w-5 h-5" /> Registrar evento
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Estado desde
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Estado hasta
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Comentario
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Cargando eventos...
                </td>
              </tr>
            ) : eventos.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No se registraron eventos.
                </td>
              </tr>
            ) : (
              eventos.map((evento) => {
                const id =
                  evento?.siniestroEventoId ??
                  evento?.SiniestroEventoId ??
                  evento?.id ??
                  evento?.Id;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2">{formatDateTime(evento?.fechaEvento ?? evento?.FechaEvento)}</td>
                    <td className="px-4 py-2">
                      {getEstadoNombre(
                        evento?.estadoDesdeId ?? evento?.EstadoDesdeId
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {getEstadoNombre(
                        evento?.estadoHastaId ?? evento?.EstadoHastaId
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {evento?.comentario ?? evento?.Comentario ?? "-"}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        className="inline-flex items-center gap-1 px-2 py-1 text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(evento)}
                        title="Eliminar evento"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Eliminar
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
        title="Registrar evento"
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Fecha</label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaEvento}
                max="9999-12-31T23:59"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fechaEvento: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estado desde
              </label>
              <select
                className="form-select w-full"
                value={form.estadoDesdeId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, estadoDesdeId: e.target.value }))
                }
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogEstados.map((estado) => (
                  <option key={estado.id} value={estado.id}>
                    {estado.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estado hasta
              </label>
              <select
                className="form-select w-full"
                value={form.estadoHastaId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, estadoHastaId: e.target.value }))
                }
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogEstados.map((estado) => (
                  <option key={estado.id} value={estado.id}>
                    {estado.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Comentario
              </label>
              <textarea
                className="form-textarea w-full"
                rows={3}
                value={form.comentario}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, comentario: e.target.value }))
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
