import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import {
  extractItems,
  toNumberOrNull,
  toDateTimeValue,
  toInputDateTime,
  formatDateTime,
} from "../utils";
import Modal from "./Modal";

const ESTADOS = ["Pendiente", "EnProceso", "Completada", "Anulada"];

export default function TareasTab({ siniestroId, onUpdated }) {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!siniestroId) return;
    fetchTareas();
  }, [siniestroId]);

  function buildForm(tarea) {
    if (!tarea) {
      return {
        titulo: "",
        descripcion: "",
        responsableId: "",
        fechaVencimiento: "",
        estado: "Pendiente",
      };
    }
    return {
      titulo: tarea?.titulo ?? tarea?.Titulo ?? "",
      descripcion: tarea?.descripcion ?? tarea?.Descripcion ?? "",
      responsableId:
        tarea?.responsableId ?? tarea?.ResponsableId ?? tarea?.responsable ?? "",
      fechaVencimiento: toInputDateTime(
        tarea?.fechaVencimiento ?? tarea?.FechaVencimiento
      ),
      estado: tarea?.estado ?? tarea?.Estado ?? "Pendiente",
    };
  }

  const fetchTareas = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroTarea", {
        siniestroId,
        pageSize: 200,
      });
      setTareas(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo tareas", err);
      setTareas([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (tarea) => {
    const id =
      tarea?.siniestroTareaId ??
      tarea?.SiniestroTareaId ??
      tarea?.id ??
      tarea?.Id;
    setEditingId(id);
    setForm(buildForm(tarea));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.titulo || !form.responsableId || !form.fechaVencimiento) {
      setError("Complete los campos obligatorios");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      Titulo: form.titulo,
      Descripcion: form.descripcion || null,
      ResponsableId: toNumberOrNull(form.responsableId),
      FechaVencimiento: toDateTimeValue(form.fechaVencimiento),
      Estado: form.estado,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroTarea/${editingId}`, {
          ...payload,
          SiniestroTareaId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroTarea", payload);
      }
      setModalOpen(false);
      fetchTareas();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando tarea", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la tarea. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (tarea) => {
    const id =
      tarea?.siniestroTareaId ?? tarea?.SiniestroTareaId ?? tarea?.id ?? tarea?.Id;
    if (!id) return;
    const confirmado = window.confirm("¿Eliminar la tarea seleccionada?");
    if (!confirmado) return;
    try {
      await ApiService.delete(`/SiniestroTarea/${id}`);
      fetchTareas();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando tarea", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar la tarea. Intente nuevamente"
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Tareas de seguimiento
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Nueva tarea
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Título
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Responsable
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha vencimiento
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Estado
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Descripción
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Cargando tareas...
                </td>
              </tr>
            ) : tareas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  No hay tareas registradas.
                </td>
              </tr>
            ) : (
              tareas.map((tarea) => {
                const id =
                  tarea?.siniestroTareaId ??
                  tarea?.SiniestroTareaId ??
                  tarea?.id ??
                  tarea?.Id;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {tarea?.titulo ?? tarea?.Titulo ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {tarea?.responsableNombre ??
                        tarea?.ResponsableNombre ??
                        tarea?.responsableId ??
                        tarea?.ResponsableId ??
                        "-"}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateTime(
                        tarea?.fechaVencimiento ?? tarea?.FechaVencimiento
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {tarea?.estado ?? tarea?.Estado ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {tarea?.descripcion ?? tarea?.Descripcion ?? "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar tarea"
                        onClick={() => openEdit(tarea)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar tarea"
                        onClick={() => handleDelete(tarea)}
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
        title={editingId ? "Editar tarea" : "Registrar tarea"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Título *
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.titulo}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, titulo: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Responsable ID *
              </label>
              <input
                type="number"
                className="form-input w-full"
                value={form.responsableId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    responsableId: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha vencimiento *
              </label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaVencimiento}
                max="9999-12-31T23:59"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaVencimiento: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Estado</label>
              <select
                className="form-select w-full"
                value={form.estado}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, estado: e.target.value }))
                }
              >
                {ESTADOS.map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Descripción
              </label>
              <textarea
                className="form-textarea w-full"
                rows={3}
                value={form.descripcion}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, descripcion: e.target.value }))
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
