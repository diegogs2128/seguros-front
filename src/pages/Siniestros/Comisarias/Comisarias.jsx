import React, { useEffect, useMemo, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import CreateComisariaModal from "./Create";
import EditComisariaModal from "./Edit";
import DeleteComisariaModal from "./Delete";

export default function Comisarias() {
  const [comisarias, setComisarias] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / (pageSize || 1))),
    [total, pageSize]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [distritos, setDistritos] = useState([]);
  const [distritoFilter, setDistritoFilter] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    cargarDistritos();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchComisarias();
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, page, pageSize, distritoFilter]);

  const cargarDistritos = async () => {
    try {
      const response = await ApiService.get("/Distrito", {
        page: 1,
        pageSize: 9999,
      });
      setDistritos(response.data || []);
    } catch (err) {
      setDistritos([]);
    }
  };

  const fetchComisarias = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ApiService.get("/SiniestroComisaria", {
        page,
        pageSize,
        search,
        distritoId: distritoFilter || undefined,
      });
      setComisarias(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setComisarias([]);
      setTotal(0);
      setError(
        err?.response?.data?.message || "Error al obtener las comisarías"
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
        `/SiniestroComisaria/Eliminar/${selected.comisariaId}`
      );
      setDeleteModalOpen(false);
      setSelected(null);
      fetchComisarias();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Error al eliminar la comisaría"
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
            Comisarías
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las comisarías registradas.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva comisaría
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-[2fr,1fr] mb-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar comisaría..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        <div>
          <select
            className="form-select w-full"
            value={distritoFilter}
            onChange={(e) => {
              setDistritoFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos los distritos</option>
            {distritos.map((distrito) => (
              <option key={distrito.distritoId} value={distrito.distritoId}>
                {distrito.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Comisaría
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Distrito
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Dirección
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Teléfono
              </th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : comisarias.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              comisarias.map((item) => (
                <tr key={item.comisariaId} className="hover:bg-slate-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">
                    {item.nombre}
                  </td>
                  <td className="px-4 py-3">{item.distritoNombre || "-"}</td>
                  <td className="px-4 py-3">{item.direccion || "-"}</td>
                  <td className="px-4 py-3">{item.telefono || "-"}</td>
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

      <CreateComisariaModal
        open={createModalOpen}
        distritos={distritos}
        onClose={() => setCreateModalOpen(false)}
        onSaved={() => {
          setCreateModalOpen(false);
          fetchComisarias();
        }}
      />
      <EditComisariaModal
        open={editModalOpen}
        distritos={distritos}
        comisaria={selected}
        onClose={() => {
          setEditModalOpen(false);
          setSelected(null);
        }}
        onSaved={() => {
          setEditModalOpen(false);
          setSelected(null);
          fetchComisarias();
        }}
      />
      <DeleteComisariaModal
        open={deleteModalOpen}
        comisaria={selected}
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
