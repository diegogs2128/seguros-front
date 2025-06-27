import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import CreateCompaniaModal from "./CreateCompania";
import EditCompaniaModal from "./EditCompania";
import ConfirmDeleteModal from "../shared/ConfirmDeleteModal";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

export default function Companias() {
  const [companias, setCompanias] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCompania, setSelectedCompania] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [companiaToDelete, setCompaniaToDelete] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchCompanias();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search, page, pageSize]);

  async function fetchCompanias() {
    setLoading(true);
    try {
      const { data, total: totalItems } = await ApiService.get(
        "/Compania/Listar",
        { page, pageSize, search }
      );
      setCompanias(data);
      setTotal(totalItems);
    } catch {
      setCompanias([]);
      setTotal(0);
    }
    setLoading(false);
  }

  async function handleDelete() {
    if (!companiaToDelete) return;
    await ApiService.delete(
      `/Compania/Eliminar/${companiaToDelete.companiaId}`
    );
    setDeleteModalOpen(false);
    setCompaniaToDelete(null);
    fetchCompanias();
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Compañías
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las compañías de seguros.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva compañía
        </button>
        <CreateCompaniaModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={fetchCompanias}
        />
        <EditCompaniaModal
          open={editModalOpen}
          compania={selectedCompania}
          onClose={() => setEditModalOpen(false)}
          onSaved={fetchCompanias}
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
            placeholder="Buscar compañía..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2"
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
                Razón Social
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                RUC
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
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : companias.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              companias.map((compania) => (
                <tr
                  key={compania.companiaId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{compania.razonSocial}</td>
                  <td className="px-4 py-2">{compania.ruc}</td>
                  <td className="px-4 py-2">{compania.codigo}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedCompania(compania);
                        setEditModalOpen(true);
                      }}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-500"
                      title="Eliminar"
                      onClick={() => {
                        setDeleteModalOpen(true);
                        setCompaniaToDelete(compania);
                      }}
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {/* Paginación */}
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Anterior
          </button>
          <span>
            Página {page} de {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="¿Eliminar compañía?"
        message={
          companiaToDelete
            ? `¿Estás seguro que deseas eliminar la compañía "${companiaToDelete.razonSocial}"? Esta acción no se puede deshacer.`
            : ""
        }
        onCancel={() => {
          setDeleteModalOpen(false);
          setCompaniaToDelete(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
