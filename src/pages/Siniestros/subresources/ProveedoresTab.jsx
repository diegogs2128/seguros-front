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

export default function ProveedoresTab({ siniestroId, onUpdated }) {
  const [asignaciones, setAsignaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [proveedores, setProveedores] = useState([]);

  useEffect(() => {
    cargarProveedores();
  }, []);

  useEffect(() => {
    if (!siniestroId) return;
    fetchAsignaciones();
  }, [siniestroId]);

  function buildForm(asignacion) {
    if (!asignacion) {
      return {
        proveedorId: "",
        rol: "",
        fechaAsignacion: toInputDateTime(new Date().toISOString()),
        observacion: "",
      };
    }
    return {
      proveedorId:
        asignacion?.proveedorSiniestroId ??
        asignacion?.ProveedorSiniestroId ??
        asignacion?.proveedor?.proveedorSiniestroId ??
        "",
      rol: asignacion?.rol ?? asignacion?.Rol ?? "",
      fechaAsignacion: toInputDateTime(
        asignacion?.fechaAsignacion ?? asignacion?.FechaAsignacion
      ),
      observacion: asignacion?.observacion ?? asignacion?.Observacion ?? "",
    };
  }

  const cargarProveedores = async () => {
    try {
      const response = await ApiService.get("/ProveedorSiniestro", {
        pageSize: 200,
      });
      setProveedores(normalizeCatalog(extractItems(response)));
    } catch (err) {
      console.error("No se pudieron cargar los proveedores", err);
      setProveedores([]);
    }
  };

  const fetchAsignaciones = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroProveedor", {
        siniestroId,
        pageSize: 200,
      });
      setAsignaciones(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo proveedores asignados", err);
      setAsignaciones([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (asignacion) => {
    const id =
      asignacion?.siniestroProveedorId ??
      asignacion?.SiniestroProveedorId ??
      asignacion?.id ??
      asignacion?.Id;
    setEditingId(id);
    setForm(buildForm(asignacion));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.proveedorId) {
      setError("Seleccione un proveedor");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      ProveedorSiniestroId: toNumberOrNull(form.proveedorId),
      Rol: form.rol || null,
      FechaAsignacion: toDateTimeValue(form.fechaAsignacion),
      Observacion: form.observacion || null,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroProveedor/${editingId}`, {
          ...payload,
          SiniestroProveedorId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroProveedor", payload);
      }
      setModalOpen(false);
      fetchAsignaciones();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando proveedor", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la asignación. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (asignacion) => {
    const id =
      asignacion?.siniestroProveedorId ??
      asignacion?.SiniestroProveedorId ??
      asignacion?.id ??
      asignacion?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar la asignación del proveedor?")) return;
    try {
      await ApiService.delete(`/SiniestroProveedor/${id}`);
      fetchAsignaciones();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando proveedor", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar la asignación. Intente nuevamente"
      );
    }
  };

  const getProveedorNombre = (id) =>
    proveedores.find((prov) => prov.id === Number(id))?.nombre || "-";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Proveedores asignados
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Asignar proveedor
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Proveedor
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Rol
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Fecha asignación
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
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Cargando proveedores...
                </td>
              </tr>
            ) : asignaciones.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No hay proveedores asignados.
                </td>
              </tr>
            ) : (
              asignaciones.map((asignacion) => {
                const id =
                  asignacion?.siniestroProveedorId ??
                  asignacion?.SiniestroProveedorId ??
                  asignacion?.id ??
                  asignacion?.Id;
                const proveedorId =
                  asignacion?.proveedorSiniestroId ??
                  asignacion?.ProveedorSiniestroId ??
                  asignacion?.proveedor?.proveedorSiniestroId;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {getProveedorNombre(proveedorId)}
                    </td>
                    <td className="px-4 py-2">
                      {asignacion?.rol ?? asignacion?.Rol ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {formatDateTime(
                        asignacion?.fechaAsignacion ??
                          asignacion?.FechaAsignacion
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {asignacion?.observacion ?? asignacion?.Observacion ?? "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar asignación"
                        onClick={() => openEdit(asignacion)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar asignación"
                        onClick={() => handleDelete(asignacion)}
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
        title={editingId ? "Editar asignación" : "Asignar proveedor"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Proveedor *
              </label>
              <select
                className="form-select w-full"
                value={form.proveedorId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, proveedorId: e.target.value }))
                }
                required
              >
                <option value="">Seleccione proveedor</option>
                {proveedores.map((proveedor) => (
                  <option key={proveedor.id} value={proveedor.id}>
                    {proveedor.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rol</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.rol}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rol: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha asignación
              </label>
              <input
                type="datetime-local"
                className="form-input w-full"
                value={form.fechaAsignacion}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    fechaAsignacion: e.target.value,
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
    </div>
  );
}
