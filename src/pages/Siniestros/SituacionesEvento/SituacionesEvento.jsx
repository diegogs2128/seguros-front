import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import CreateSituacionEventoModal from "./Create";
import EditSituacionEventoModal from "./Edit";
import DeleteSituacionEventoModal from "./Delete";

export default function SituacionesEvento() {
  const [situaciones, setSituaciones] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / (pageSize || 1)));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchSituaciones();
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, page, pageSize]);

  const fetchSituaciones = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ApiService.get("/SiniestroSituacionEvento", {
        page,
        pageSize,
        search,
      });
      setSituaciones(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setSituaciones([]);
      setTotal(0);
      setError(
        err?.response?.data?.message || "Error al obtener las situaciones"
      );
    }
    setLoading(false);
  };

  const handleOpenEdit = (item) => {
    setSelected(item);
    setEditModalOpen(true);
  };

  const handleOpenDelete = (item) => {
    setSelected(item);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!selected) return;
    setDeleteLoading(true);
    try {
      await ApiService.delete(
        `/SiniestroSituacionEvento/Eliminar/${selected.situacionEventoId}`
      );
      setDeleteModalOpen(false);
      setSelected(null);
      fetchSituaciones();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Error al eliminar la situación"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Situaciones del evento
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las situaciones disponibles para los eventos.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva situación
        </button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar situación..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
              </th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : situaciones.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              situaciones.map((item) => (
                <tr
                  key={item.situacionEventoId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-3">{item.nombre}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        item.activo
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-600"
                      }`}
                    >
                      {item.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar"
                        onClick={() => handleOpenEdit(item)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-500"
                        title="Eliminar"
                        onClick={() => handleOpenDelete(item)}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 px-4 pb-2">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Registros por página</label>
            <select
              className="form-select text-sm"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-sm text-gray-600">
              Página {page} de {totalPages}
            </span>
            <button
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded bg-red-50 text-red-600 text-sm border border-red-100">
          {error}
        </div>
      )}

      <CreateSituacionEventoModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSaved={() => {
          setCreateModalOpen(false);
          fetchSituaciones();
        }}
      />
      <EditSituacionEventoModal
        open={editModalOpen}
        situacion={selected}
        onClose={() => {
          setEditModalOpen(false);
          setSelected(null);
        }}
        onSaved={() => {
          setEditModalOpen(false);
          setSelected(null);
          fetchSituaciones();
        }}
      />
      <DeleteSituacionEventoModal
        open={deleteModalOpen}
        situacion={selected}
        loading={deleteLoading}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelected(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
