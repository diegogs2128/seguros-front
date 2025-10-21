import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { extractItems } from "../utils";
import Modal from "./Modal";

const TIPOS_OBJETO = ["Persona", "Bien", "Vehiculo", "Otro"];

export default function AfectadosTab({ siniestroId, onUpdated }) {
  const [afectados, setAfectados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!siniestroId) return;
    fetchAfectados();
  }, [siniestroId]);

  function buildForm(afectado) {
    if (!afectado) {
      return {
        tipoObjeto: "Persona",
        descripcion: "",
        esAsegurado: false,
      };
    }
    return {
      tipoObjeto: afectado?.tipoObjeto ?? afectado?.TipoObjeto ?? "Persona",
      descripcion: afectado?.descripcion ?? afectado?.Descripcion ?? "",
      esAsegurado: Boolean(afectado?.esAsegurado ?? afectado?.EsAsegurado),
    };
  }

  const fetchAfectados = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroAfectado", {
        siniestroId,
        pageSize: 200,
      });
      setAfectados(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo afectados", err);
      setAfectados([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (afectado) => {
    const id =
      afectado?.afectadoId ??
      afectado?.AfectadoId ??
      afectado?.siniestroAfectadoId ??
      afectado?.SiniestroAfectadoId ??
      afectado?.id ??
      afectado?.Id;
    setEditingId(id);
    setForm(buildForm(afectado));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.descripcion) {
      setError("Indique la descripción del afectado");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      TipoObjeto: form.tipoObjeto,
      Descripcion: form.descripcion,
      EsAsegurado: Boolean(form.esAsegurado),
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroAfectado/${editingId}`, {
          ...payload,
          AfectadoId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroAfectado", payload);
      }
      setModalOpen(false);
      fetchAfectados();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando afectado", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar el afectado. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (afectado) => {
    const id =
      afectado?.afectadoId ??
      afectado?.AfectadoId ??
      afectado?.siniestroAfectadoId ??
      afectado?.SiniestroAfectadoId ??
      afectado?.id ??
      afectado?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar el afectado seleccionado?")) return;
    try {
      await ApiService.delete(`/SiniestroAfectado/${id}`);
      fetchAfectados();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando afectado", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el afectado. Intente nuevamente"
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Afectados
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Añadir afectado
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
                Descripción
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Es asegurado
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                  Cargando afectados...
                </td>
              </tr>
            ) : afectados.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                  No hay afectados registrados.
                </td>
              </tr>
            ) : (
              afectados.map((afectado) => {
                const id =
                  afectado?.afectadoId ??
                  afectado?.AfectadoId ??
                  afectado?.siniestroAfectadoId ??
                  afectado?.SiniestroAfectadoId ??
                  afectado?.id ??
                  afectado?.Id;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2">
                      {afectado?.tipoObjeto ?? afectado?.TipoObjeto ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {afectado?.descripcion ?? afectado?.Descripcion ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {Boolean(afectado?.esAsegurado ?? afectado?.EsAsegurado)
                        ? "Sí"
                        : "No"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar afectado"
                        onClick={() => openEdit(afectado)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar afectado"
                        onClick={() => handleDelete(afectado)}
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
        title={editingId ? "Editar afectado" : "Registrar afectado"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select
                className="form-select w-full"
                value={form.tipoObjeto}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tipoObjeto: e.target.value }))
                }
              >
                {TIPOS_OBJETO.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Es asegurado
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.esAsegurado}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      esAsegurado: e.target.checked,
                    }))
                  }
                />
                Sí
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Descripción *
              </label>
              <textarea
                className="form-textarea w-full"
                rows={3}
                value={form.descripcion}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, descripcion: e.target.value }))
                }
                required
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
