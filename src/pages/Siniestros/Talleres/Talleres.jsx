import React, { useEffect, useMemo, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import CreateTallerModal from "./Create";
import EditTallerModal from "./Edit";
import DeleteTallerModal from "./Delete";

export default function Talleres() {
  const [talleres, setTalleres] = useState([]);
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
      fetchTalleres();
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

  const fetchTalleres = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ApiService.get("/SiniestroTaller", {
        page,
        pageSize,
        search,
        distritoId: distritoFilter || undefined,
      });
      setTalleres(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setTalleres([]);
      setTotal(0);
      setError(err?.response?.data?.message || "Error al obtener los talleres");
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
      await ApiService.delete(`/SiniestroTaller/Eliminar/${selected.tallerId}`);
      setDeleteModalOpen(false);
      setSelected(null);
      fetchTalleres();
    } catch (err) {
      setError(err?.response?.data?.message || "Error al eliminar el taller");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Talleres
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra los talleres disponibles para los siniestros.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo taller
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-[2fr,1fr] mb-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar taller..."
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
                Taller
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Distrito
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Dirección
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Contacto
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Teléfono
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Email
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
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : talleres.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              talleres.map((item) => (
                <tr
                  key={item.tallerId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-800 dark:text-slate-100">
                        {item.nombre}
                      </span>
                      {item.ruc && (
                        <span className="text-xs text-slate-500">RUC: {item.ruc}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{item.distrito || "-"}</td>
                  <td className="px-4 py-3">{item.direccion || "-"}</td>
                  <td className="px-4 py-3">{item.contacto || "-"}</td>
                  <td className="px-4 py-3">{item.telefono || "-"}</td>
                  <td className="px-4 py-3">{item.email || "-"}</td>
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

      <CreateTallerModal
        open={createModalOpen}
        distritos={distritos}
        onClose={() => setCreateModalOpen(false)}
        onSaved={() => {
          setCreateModalOpen(false);
          fetchTalleres();
        }}
      />
      <EditTallerModal
        open={editModalOpen}
        taller={selected}
        distritos={distritos}
        onClose={() => {
          setEditModalOpen(false);
          setSelected(null);
        }}
        onSaved={() => {
          setEditModalOpen(false);
          setSelected(null);
          fetchTalleres();
        }}
      />
      <DeleteTallerModal
        open={deleteModalOpen}
        taller={selected}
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
