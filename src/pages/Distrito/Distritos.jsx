import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import CreateDistritoModal from "./Create";
import EditDistritoModal from "./Edit";
import DeleteDistritoModal from "./Delete";

export default function Distritos() {
  const [distritos, setDistritos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [loading, setLoading] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDistrito, setSelectedDistrito] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [distritoToDelete, setDistritoToDelete] = useState(null);

  useEffect(() => {
    cargarDistritos();
    cargarProvincias();
  }, [page, pageSize, search]);

  const cargarDistritos = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/Distrito", {
        page,
        pageSize,
        search,
      });
      setDistritos(response.data);
      setTotal(response.total);
    } catch (err) {
      setDistritos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const cargarProvincias = async () => {
    try {
      const response = await ApiService.get("/Provincia", {
        page: 1,
        pageSize: 9999,
      });
      setProvincias(response.data);
    } catch (err) {
      setProvincias([]);
    }
  };

  const handleDeleteDistrito = async () => {
    if (!distritoToDelete) return;
    try {
      await ApiService.delete(
        `/Distrito/Eliminar/${distritoToDelete.distritoId}`
      );
      setDeleteModalOpen(false);
      setDistritoToDelete(null);
      cargarDistritos();
    } catch (err) {
      alert("Error al eliminar");
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Distritos
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra los distritos.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo distrito
        </button>
      </div>
      {/* Buscador */}
      <div className="mb-4">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar distrito..."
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
                Distrito
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Provincia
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
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : distritos.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              distritos.map((distrito) => (
                <tr key={distrito.id}>
                  <td className="px-4 py-2">{distrito.nombre}</td>
                  <td className="px-4 py-2">{distrito.provinciaNombre}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        distrito.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {distrito.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedDistrito(distrito);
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
                        setDistritoToDelete(distrito);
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
      {/* Modales */}
      <CreateDistritoModal
        open={modalOpen}
        provincias={provincias}
        onClose={() => setModalOpen(false)}
        onSaved={cargarDistritos}
      />
      <EditDistritoModal
        open={editModalOpen}
        provincias={provincias}
        distrito={selectedDistrito}
        onClose={() => setEditModalOpen(false)}
        onSaved={cargarDistritos}
      />
      <DeleteDistritoModal
        open={deleteModalOpen}
        distrito={distritoToDelete}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteDistrito}
      />
    </div>
  );
}
