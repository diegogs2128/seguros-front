import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import NuevoUsuarioModal from "./Create";
import EditUsuarioModal from "./Edit";
import ConfirmDeleteModalUsuario from "./Delete";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUsuario, setSelectedUsuario] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [usuarioToDelete, setUsuarioToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      DataInicial();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search, page, pageSize]);

  const DataInicial = async () => {
    try {
      const response = await ApiService.get("/Trabajador", {
        page,
        pageSize,
        search,
      });
      setUsuarios(response.data);
      setTotal(response.total);
      console.log(response.data);
    } catch (err) {
      setUsuarios([]);
      setTotal(0);
      setError(err.message || "Error al traer información");
    }
  };

  const handleSaveEdit = async (usuarioData) => {
    debugger;
    await ApiService.put("/Trabajador/Editar", usuarioData);
    setEditModalOpen(false);
    setSelectedUsuario(null);
    DataInicial();
  };

  const handleDeleteUsuario = async () => {
    if (!usuarioToDelete) return;
    setDeleteLoading(true);
    try {
      await ApiService.delete(
        `/Trabajador/Eliminar/${usuarioToDelete.usuarioId}`
      );
      setDeleteModalOpen(false);
      setUsuarioToDelete(null);
      DataInicial();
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
            Trabajador
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra los trabajador.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo trabajador
        </button>
        <NuevoUsuarioModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={DataInicial}
        />
        <EditUsuarioModal
          open={editModalOpen}
          usuario={selectedUsuario}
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
            placeholder="Buscar usuario..."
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
                Nombres
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Apellido
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Documento
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Email
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Rol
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
            ) : usuarios.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              usuarios.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">
                    {user.nombre} {user.apellido}
                  </td>
                  <td className="px-4 py-2">{user.documento}</td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.telefono}</td>
                  <td className="px-4 py-2">{user.rolNombre}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        user.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {user.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedUsuario(user);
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
                        setUsuarioToDelete(user);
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
      <ConfirmDeleteModalUsuario
        open={deleteModalOpen}
        title="¿Eliminar rol?"
        message={
          usuarioToDelete
            ? `¿Estás seguro que deseas eliminar el ramo "${usuarioToDelete.nombre}"? Esta acción no se puede deshacer.`
            : ""
        }
        onCancel={() => {
          setDeleteModalOpen(false);
          setUsuarioToDelete(null);
        }}
        onConfirm={handleDeleteUsuario}
        loading={deleteLoading}
      />
    </div>
  );
}
