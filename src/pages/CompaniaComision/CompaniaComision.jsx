import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import CreateComisionModal from "./Create";
import EditComisionModal from "./Edit";
import ConfirmDeleteModal from "./Delete";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
export default function CompaniaComision() {
  const [comisiones, setComisiones] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedComision, setSelectedComision] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [comisionToDelete, setComisionToDelete] = useState(null);
  const [loading, setLoading] = useState(false);

  // Paginación
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const loadComisiones = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get(`/CampaniaComision/`, {
        params: { page, pageSize, search },
      });
      setComisiones(data.items || data);
      setTotal(data.total || 0);
    } catch {
      setComisiones([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadComisiones();
  }, [search, page]);

  const handleDelete = async () => {
    if (!comisionToDelete) return;
    await ApiService.delete(
      `/CampaniaComision/Eliminar/${comisionToDelete.id}`
    );
    setDeleteModalOpen(false);
    loadComisiones();
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Empresas - Comisiones</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          onClick={() => setModalOpen(true)}
        >
          Nueva Comisión
        </button>
      </div>
      <input
        className="form-input mb-4 w-full"
        placeholder="Buscar compañía o producto..."
        value={search}
        onChange={(e) => {
          setPage(1);
          setSearch(e.target.value);
        }}
      />
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Compañía
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Producto
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Comisión
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Activo
              </th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8">
                  Cargando...
                </td>
              </tr>
            ) : comisiones.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8">
                  Sin resultados
                </td>
              </tr>
            ) : (
              comisiones.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{c.companiaNombre}</td>
                  <td className="px-4 py-2">{c.productoNombre}</td>
                  <td className="px-4 py-2">{c.comision}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        c.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {c.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>

                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                      title="Editar"
                      onClick={() => {
                        setSelectedComision(c);
                        setEditModalOpen(true);
                      }}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 text-red-600 hover:bg-red-100 rounded"
                      title="Eliminar"
                      onClick={() => {
                        setComisionToDelete(c);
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
      </div>
      {/* Paginación */}
      <div className="flex items-center justify-between mt-6">
        <span className="text-sm text-gray-600">
          Página {page} de {totalPages || 1}
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 rounded bg-gray-100 text-gray-600 disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 rounded bg-gray-100 text-gray-600 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
      {/* Modals */}
      <CreateComisionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadComisiones}
      />
      <EditComisionModal
        open={editModalOpen}
        comision={selectedComision}
        onClose={() => setEditModalOpen(false)}
        onSaved={loadComisiones}
      />
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="¿Eliminar comisión?"
        message={
          comisionToDelete
            ? `¿Deseas eliminar la comisión de ${comisionToDelete.companiaNombre} - ${comisionToDelete.productoNombre}?`
            : ""
        }
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
