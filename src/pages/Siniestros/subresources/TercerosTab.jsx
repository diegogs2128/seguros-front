import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { extractItems, toNumberOrNull, toDecimalOrNull } from "../utils";
import Modal from "./Modal";

export default function TercerosTab({ siniestroId, onUpdated }) {
  const [terceros, setTerceros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(buildForm());
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!siniestroId) return;
    fetchTerceros();
  }, [siniestroId]);

  function buildForm(tercero) {
    if (!tercero) {
      return {
        tipoTerceroId: "",
        nombreCompleto: "",
        documento: "",
        telefono: "",
        email: "",
        aseguradora: "",
        numeroSiniestro: "",
        placa: "",
        responsabilidadPct: "",
        observacion: "",
      };
    }
    return {
      tipoTerceroId: tercero?.tipoTerceroId ?? tercero?.TipoTerceroId ?? "",
      nombreCompleto:
        tercero?.nombreCompleto ?? tercero?.NombreCompleto ?? "",
      documento: tercero?.documento ?? tercero?.Documento ?? "",
      telefono: tercero?.telefono ?? tercero?.Telefono ?? "",
      email: tercero?.email ?? tercero?.Email ?? "",
      aseguradora: tercero?.aseguradora ?? tercero?.Aseguradora ?? "",
      numeroSiniestro:
        tercero?.numeroSiniestro ?? tercero?.NumeroSiniestro ?? "",
      placa: tercero?.placa ?? tercero?.Placa ?? "",
      responsabilidadPct:
        tercero?.responsabilidadPct ??
        tercero?.ResponsabilidadPct ??
        "",
      observacion: tercero?.observacion ?? tercero?.Observacion ?? "",
    };
  }

  const fetchTerceros = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/SiniestroTercero", {
        siniestroId,
        pageSize: 200,
      });
      setTerceros(extractItems(response));
    } catch (err) {
      console.error("Error obteniendo terceros", err);
      setTerceros([]);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(buildForm());
    setError("");
    setModalOpen(true);
  };

  const openEdit = (tercero) => {
    const id =
      tercero?.siniestroTerceroId ??
      tercero?.SiniestroTerceroId ??
      tercero?.id ??
      tercero?.Id;
    setEditingId(id);
    setForm(buildForm(tercero));
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.nombreCompleto) {
      setError("Indique el nombre del tercero");
      return;
    }

    const payload = {
      SiniestroId: siniestroId,
      TipoTerceroId: toNumberOrNull(form.tipoTerceroId),
      NombreCompleto: form.nombreCompleto,
      Documento: form.documento || null,
      Telefono: form.telefono || null,
      Email: form.email || null,
      Aseguradora: form.aseguradora || null,
      NumeroSiniestro: form.numeroSiniestro || null,
      Placa: form.placa || null,
      ResponsabilidadPct: toDecimalOrNull(form.responsabilidadPct),
      Observacion: form.observacion || null,
    };

    try {
      if (editingId) {
        await ApiService.put(`/SiniestroTercero/${editingId}`, {
          ...payload,
          SiniestroTerceroId: editingId,
        });
      } else {
        await ApiService.post("/SiniestroTercero", payload);
      }
      setModalOpen(false);
      fetchTerceros();
      onUpdated?.();
    } catch (err) {
      console.error("Error guardando tercero", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar el tercero. Intente nuevamente"
      );
    }
  };

  const handleDelete = async (tercero) => {
    const id =
      tercero?.siniestroTerceroId ??
      tercero?.SiniestroTerceroId ??
      tercero?.id ??
      tercero?.Id;
    if (!id) return;
    if (!window.confirm("¿Eliminar el tercero seleccionado?")) return;
    try {
      await ApiService.delete(`/SiniestroTercero/${id}`);
      fetchTerceros();
      onUpdated?.();
    } catch (err) {
      console.error("Error eliminando tercero", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el tercero. Intente nuevamente"
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-gray-100">
          Terceros involucrados
        </h3>
        <button
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          onClick={openCreate}
        >
          <PlusIcon className="w-5 h-5" /> Añadir tercero
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Documento
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Contacto
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Aseguradora
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500">
                Responsabilidad %
              </th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Cargando terceros...
                </td>
              </tr>
            ) : terceros.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  No hay terceros registrados.
                </td>
              </tr>
            ) : (
              terceros.map((tercero) => {
                const id =
                  tercero?.siniestroTerceroId ??
                  tercero?.SiniestroTerceroId ??
                  tercero?.id ??
                  tercero?.Id;
                return (
                  <tr key={id} className="border-t border-slate-200">
                    <td className="px-4 py-2 font-medium text-slate-700">
                      {tercero?.nombreCompleto ??
                        tercero?.NombreCompleto ??
                        "-"}
                    </td>
                    <td className="px-4 py-2">
                      {tercero?.documento ?? tercero?.Documento ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      <div>{tercero?.telefono ?? tercero?.Telefono ?? "-"}</div>
                      <div className="text-xs text-slate-500">
                        {tercero?.email ?? tercero?.Email ?? ""}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      {tercero?.aseguradora ?? tercero?.Aseguradora ?? "-"}
                    </td>
                    <td className="px-4 py-2">
                      {tercero?.responsabilidadPct ??
                        tercero?.ResponsabilidadPct ??
                        "-"}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar tercero"
                        onClick={() => openEdit(tercero)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Eliminar tercero"
                        onClick={() => handleDelete(tercero)}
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
        title={editingId ? "Editar tercero" : "Registrar tercero"}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo de tercero (ID)
              </label>
              <input
                type="number"
                className="form-input w-full"
                value={form.tipoTerceroId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tipoTerceroId: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Nombre completo *
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.nombreCompleto}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nombreCompleto: e.target.value,
                  }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Documento</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.documento}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, documento: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.telefono}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, telefono: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="form-input w-full"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Aseguradora
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.aseguradora}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, aseguradora: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Número siniestro
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.numeroSiniestro}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, numeroSiniestro: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Placa</label>
              <input
                type="text"
                className="form-input w-full"
                value={form.placa}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, placa: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Responsabilidad %
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input w-full"
                value={form.responsabilidadPct}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    responsabilidadPct: e.target.value,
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
