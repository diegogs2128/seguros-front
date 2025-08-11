import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import NuevoAccionModal from "./Create";
import EditAccionModal from "./Edit";
import ConfirmDeleteModalAccion from "./Delete";

export default function Acciones() {
  const [acciones, setAcciones] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAccion, setSelectedAccion] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [accionToDelete, setAccionToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchAcciones();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search, page, pageSize]);

  const fetchAcciones = async () => {
    try {
      const response = await ApiService.get("/Accion", {
        page,
        pageSize,
        search,
      });
      debugger;
      setAcciones(response.data);
      setTotal(response.total);
    } catch (err) {
      setAcciones([]);
      setTotal(0);
    }
  };

  const handleSaveEdit = async (accionData) => {
    debugger;
    await ApiService.put("/Accion/Editar", {
      Id: accionData.id,
      Nombre: accionData.nombre,
      Codigo: accionData.codigo,
    });
    setEditModalOpen(false);
    setSelectedAccion(null);
    fetchAcciones();
  };

  const handleDeleteAccion = async () => {
    if (!accionToDelete) return;
    setDeleteLoading(true);
    try {
      await ApiService.delete(`/Accion/Eliminar/${accionToDelete.id}`);
      setDeleteModalOpen(false);
      setAccionToDelete(null);
      fetchAcciones();
    } catch (err) {
      alert("Error al eliminar: " + (err.message ?? "Error desconocido"));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Acciones
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las acciones del sistema.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}>
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva acción
        </button>
        <NuevoAccionModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={fetchAcciones}
        />
        <EditAccionModal
          open={editModalOpen}
          accion={selectedAccion}
          onClose={() => setEditModalOpen(false)}
          onSave={handleSaveEdit}
        />
      </div>
      {/* Buscador */}
      <div className="mb-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar acciones..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
      </div>
      {/* Tabla */}
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Código
              </th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : acciones.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              acciones.map((accion) => (
                <tr
                  key={accion.id}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800">
                  <td className="px-4 py-2">{accion.nombre}</td>
                  <td className="px-4 py-2">{accion.codigo}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedAccion(accion);
                        setEditModalOpen(true);
                      }}>
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-500"
                      title="Eliminar"
                      onClick={() => {
                        setDeleteModalOpen(true);
                        setAccionToDelete(accion);
                      }}>
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
            disabled={page === 1}>
            Anterior
          </button>
          <span className="text-sm text-gray-600">
            Página {page} de {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => (p < totalPages ? p + 1 : p))}
            className="px-4 py-2 rounded bg-gray-200 disabled:opacity-50"
            disabled={page === totalPages}>
            Siguiente
          </button>
        </div>
      </div>
      <ConfirmDeleteModalAccion
        open={deleteModalOpen}
        message="Esta acción no se puede deshacer."
        onCancel={() => {
          setDeleteModalOpen(false);
          setAccionToDelete(null);
        }}
        onConfirm={handleDeleteAccion}
        loading={deleteLoading}
      />
    </div>
  );
}
