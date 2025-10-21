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
  toDateTimeValue,
  toInputDateTime,
  formatDateTime,
} from "../utils";
import Modal from "./Modal";

export default function NotificacionesTab({ siniestroId, onUpdated }) {
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [tiposNotificacion, setTiposNotificacion] = useState([]);

  useEffect(() => {
    cargarTipos();
  }, []);

  useEffect(() => {
    if (!siniestroId) return;
    fetchNotificaciones();
  }, [siniestroId]);

  function buildForm(notificacion) {
    if (!notificacion) {
      return {
        tipoNotificacionId: "",
        fecha: toInputDateTime(new Date().toISOString()),
        detalle: "",
        estadoActual: "",
        documentoVinculado: "",
      };
    }
    return {
      tipoNotificacionId:
        notificacion?.tipoNotificacionId ??
        notificacion?.TipoNotificacionId ??
        notificacion?.tipoNotificacionJudicialId ??
        notificacion?.TipoNotificacionJudicialId ??
        "",
      fecha: toInputDateTime(notificacion?.fecha ?? notificacion?.Fecha),
      detalle: notificacion?.detalle ?? notificacion?.Detalle ?? "",
      estadoActual:
        notificacion?.estadoActual ?? notificacion?.EstadoActual ?? "",
      documentoVinculado:
        notificacion?.documentoVinculado ??
        notificacion?.DocumentoVinculado ??
        "",
    };
  }

  const cargarTipos = async () => {
    try {
      const response = await ApiService.get(
        "/SiniestroCatalogo/TiposNotificacionJudicial",
        { pageSize: 200 }
      );
      setTiposNotificacion(normalizeCatalog(extractItems(response)));
    } catch (err) {
      console.error("No se pudieron cargar los tipos de notificación", err);
      setTiposNotificacion([]);
    }
  };

  const fetchNotificaciones = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get(
        "/SiniestroNotificacionJudicial",
        { siniestroId, pageSize: 200 }
      );
      setNotificaciones(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo notificaciones", err);
      setNotificaciones([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (notificacion) => {
    const id =
      notificacion?.siniestroNotificacionJudicialId ??
      notificacion?.SiniestroNotificacionJudicialId ??
      notificacion?.id ??
      notificacion?.Id;
    setEditingId(id);
    setForm(buildForm(notificacion));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.tipoNotificacionId) {
      setError("Seleccione el tipo de notificación");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      TipoNotificacionId: toNumberOrNull(form.tipoNotificacionId),
      Fecha: toDateTimeValue(form.fecha),
      Detalle: form.detalle || null,
      EstadoActual: form.estadoActual || null,
      DocumentoVinculado: form.documentoVinculado || null,
    };

    try {
      if (editingId) {
        await ApiService.put(
          `/SiniestroNotificacionJudicial/${editingId}`,
          {
            ...payload,
            SiniestroNotificacionJudicialId: editingId,
          }
        );
      } else {
        await ApiService.post("/SiniestroNotificacionJudicial", payload);
      }
      setModalOpen(false);
      fetchNotificaciones();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando notificación", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la notificación. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (notificacion) => {
    const id =
      notificacion?.siniestroNotificacionJudicialId ??
      notificacion?.SiniestroNotificacionJudicialId ??
      notificacion?.id ??
      notificacion?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar la notificación judicial?")) return;
    try {
      await ApiService.delete(`/SiniestroNotificacionJudicial/${id}`);
      fetchNotificaciones();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando notificación", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar la notificación. Intente nuevamente"
      );
    }
  };

  const getTipoNombre = (id) =>
    tiposNotificacion.find((tipo) => tipo.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Notificaciones judiciales
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Registrar notificación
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
                Fecha
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Estado
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Detalle
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Cargando notificaciones...
                </td>
              </tr>
            ) : notificaciones.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No hay notificaciones registradas.
                </td>
              </tr>
            ) : (
              notificaciones.map((notificacion) => {
                const id =
                  notificacion?.siniestroNotificacionJudicialId ??
                  notificacion?.SiniestroNotificacionJudicialId ??
                  notificacion?.id ??
                  notificacion?.Id;
                const tipoId =
                  notificacion?.tipoNotificacionId ??
                  notificacion?.TipoNotificacionId ??
                  notificacion?.tipoNotificacionJudicialId ??
                  notificacion?.TipoNotificacionJudicialId;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {getTipoNombre(tipoId)}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateTime(notificacion?.fecha ?? notificacion?.Fecha)}
                    </td>
                    <td className="px-4 py-2">
                      {notificacion?.estadoActual ??
                        notificacion?.EstadoActual ??
                        "-"}
                    </td>
                    <td className="px-4 py-2">
                      <div>{notificacion?.detalle ?? notificacion?.Detalle ?? "-"}</div>
                      <div className="text-xs text-slate-500">
                        {notificacion?.documentoVinculado ??
                          notificacion?.DocumentoVinculado ??
                          ""}
                      </div>
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar notificación"
                        onClick={() => openEdit(notificacion)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar notificación"
                        onClick={() => handleDelete(notificacion)}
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
        title={editingId ? "Editar notificación" : "Registrar notificación"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo de notificación *
              </label>
              <select
                className="form-select w-full"
                value={form.tipoNotificacionId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    tipoNotificacionId: e.target.value,
                  }))
                }
                required
              >
                <option value="">Seleccione</option>
                {tiposNotificacion.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fecha *</label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fecha}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fecha: e.target.value }))
                }
                required
                max="9999-12-31T23:59"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Detalle</label>
              <textarea
                className="form-textarea w-full"
                rows={3}
                value={form.detalle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, detalle: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estado actual
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.estadoActual}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, estadoActual: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Documento vinculado
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.documentoVinculado}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    documentoVinculado: e.target.value,
                  }))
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
