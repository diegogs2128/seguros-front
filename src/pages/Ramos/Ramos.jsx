import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import NuevoRamoModal from "./Create";
import EditRamoModal from "./Edit";
import ConfirmDeleteModal from "./Delete";

export default function Ramos() {
  const [ramos, setRamos] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRamo, setSelectedRamo] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [ramoToDelete, setRamoToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      DataInicial();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search, page, pageSize]);

  const DataInicial = async () => {
    try {
      const response = await ApiService.get("/Ramos", {
        page,
        pageSize,
        search,
      });
      setRamos(response.data);
      setTotal(response.total);
    } catch (err) {
      setRamos([]);
      setTotal(0);
      setError(err.message || "Error al traer información");
    }
  };

  const handleSaveEdit = async (ramoData) => {
    await ApiService.put("/Ramos/Editar", ramoData);
    setEditModalOpen(false);
    setSelectedRamo(null);
    DataInicial();
  };

  const handleDeleteRamo = async () => {
    if (!ramoToDelete) return;
    setDeleteLoading(true);
    try {
      await ApiService.delete(`/Ramos/Eliminar/${ramoToDelete.id}`);
      setDeleteModalOpen(false);
      setRamoToDelete(null);
      DataInicial(); // Refresca lista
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
            Ramos
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra los ramos de pólizas.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo ramo
        </button>
        <NuevoRamoModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={DataInicial}
        />
        <EditRamoModal
          open={editModalOpen}
          ramo={selectedRamo}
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
            placeholder="Buscar ramo..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            value={search}
            onChange={(e) => {
              setPage(1); // Si busca, resetea la página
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
                Ramo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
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
            ) : ramos.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              ramos.map((ramo) => (
                <tr
                  key={ramo.id}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{ramo.nombre}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        ramo.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {ramo.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedRamo(ramo);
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
                        setRamoToDelete(ramo);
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
        title="¿Eliminar ramo?"
        message={
          ramoToDelete
            ? `¿Estás seguro que deseas eliminar el ramo "${ramoToDelete.nombre}"? Esta acción no se puede deshacer.`
            : ""
        }
        onCancel={() => {
          setDeleteModalOpen(false);
          setRamoToDelete(null);
        }}
        onConfirm={handleDeleteRamo}
        loading={deleteLoading}
      />
    </div>
  );
}
