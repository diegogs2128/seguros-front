import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import CreateProductoModal from "./Create";
import EditProductoModal from "./Edit";
import ConfirmDeleteModal from "./Delete";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productoToDelete, setProductoToDelete] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, [search, page]);

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const res = await ApiService.get("/Producto", { page, pageSize, search });
      setProductos(res.data);
      setTotal(res.total || 0);
    } catch {
      setProductos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    debugger;
    if (!productoToDelete) return;
    try {
      await ApiService.delete(`/Producto/Eliminar/${productoToDelete.id}`);
      setDeleteModalOpen(false);
      setProductoToDelete(null);
      cargarProductos();
    } catch (err) {
      alert("Error al eliminar: " + (err.message ?? "Error desconocido"));
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Productos
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Gestione los productos de la corredora.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo producto
        </button>
        <CreateProductoModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={cargarProductos}
        />
        <EditProductoModal
          open={editModalOpen}
          producto={selectedProducto}
          onClose={() => setEditModalOpen(false)}
          onSaved={cargarProductos}
        />
      </div>
      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar producto, ramo o compañía..."
          className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Ramo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Compañía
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
            ) : productos.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              productos.map((prod) => (
                <tr
                  key={prod.productoId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{prod.nombreProducto}</td>
                  <td className="px-4 py-2">{prod.ramoNombre}</td>
                  <td className="px-4 py-2">{prod.companiaNombre}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedProducto(prod);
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
                        setProductoToDelete(prod);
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
            Página {page} de {Math.max(1, Math.ceil(total / pageSize))}
          </span>
          <button
            onClick={() =>
              setPage((p) => Math.min(Math.ceil(total / pageSize), p + 1))
            }
            disabled={page >= Math.ceil(total / pageSize)}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="¿Eliminar producto?"
        message={
          productoToDelete
            ? `¿Seguro que deseas eliminar "${productoToDelete.nombreProducto}"?`
            : ""
        }
        onCancel={() => {
          setDeleteModalOpen(false);
          setProductoToDelete(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
