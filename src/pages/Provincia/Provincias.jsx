import React, { useState, useEffect } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import CrearProvinciaModal from "./Create";
import EditarProvinciaModal from "./Edit";
import ConfirmDeleteModal from "./Delete";

export default function Provincias() {
  const [provincias, setProvincias] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProvincia, setSelectedProvincia] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    cargarProvincias();
    cargarDepartamentos();
  }, [page, search]);

  const cargarProvincias = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/Provincia", {
        page,
        pageSize,
        search,
      });
      setProvincias(response.data);
      setTotal(response.total);
    } catch {
      setProvincias([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const cargarDepartamentos = async () => {
    try {
      const res = await ApiService.get("/Departamento", {
        page: 1,
        pageSize: 100,
      });
      setDepartamentos(res.data);
    } catch {
      setDepartamentos([]);
    }
  };

  const handleDelete = async () => {
    if (!selectedProvincia) return;
    try {
      await ApiService.delete(
        `/Provincia/Eliminar/${selectedProvincia.provinciaId}`
      );
      setDeleteModalOpen(false);
      cargarProvincias();
    } catch {}
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Provincias
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las provincias por departamento.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva provincia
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
            placeholder="Buscar provincia..."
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
                Provincia
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Departamento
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
            ) : provincias.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              provincias.map((prov) => (
                <tr
                  key={prov.provinciaId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{prov.nombre}</td>
                  <td className="px-4 py-2">
                    {departamentos.find(
                      (d) => d.departamentoId === prov.departamentoId
                    )?.nombre || "--"}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        prov.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {prov.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedProvincia(prov);
                        setEditModalOpen(true);
                      }}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-500"
                      title="Eliminar"
                      onClick={() => {
                        setSelectedProvincia(prov);
                        setDeleteModalOpen(true);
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
      {/* Modals */}
      <CrearProvinciaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={cargarProvincias}
        departamentos={departamentos}
      />
      <EditarProvinciaModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSaved={cargarProvincias}
        provincia={selectedProvincia}
        departamentos={departamentos}
      />
      <ConfirmDeleteModal
        open={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar provincia?"
        message={
          selectedProvincia
            ? `¿Estás seguro que deseas eliminar la provincia "${selectedProvincia.nombre}"?`
            : ""
        }
      />
    </div>
  );
}
