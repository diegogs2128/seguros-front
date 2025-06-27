import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import CreateClienteModal from "./Create";
import EditClienteModal from "./Edit";
import DeleteClienteModal from "./Delete";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [comerciales, setComerciales] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      cargarComerciales();
      fetchClientes();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [search, page, pageSize]);

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/Cliente", {
        page,
        pageSize,
        search,
      });
      debugger;
      setClientes(response.data);
      setTotal(response.total);
    } catch (err) {
      setClientes([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const cargarComerciales = async () => {
    try {
      const res = await ApiService.get("/Trabajador/ObtenerComerciales");
      setComerciales(res.data);
    } catch {
      setComerciales([]);
    }
  };

  const handleSaveEdit = async (clienteData) => {
    await ApiService.put("/Cliente/Editar", clienteData);
    setEditModalOpen(false);
    setSelectedCliente(null);
    fetchClientes();
  };

  const handleDeleteCliente = async () => {
    if (!clienteToDelete) return;
    try {
      await ApiService.delete(`/Cliente/Eliminar/${clienteToDelete.clienteId}`);
      setDeleteModalOpen(false);
      setClienteToDelete(null);
      fetchClientes();
    } catch (err) {
      alert("Error al eliminar: " + (err.message ?? "Error desconocido"));
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Clientes
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra los clientes.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo cliente
        </button>
        <CreateClienteModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={fetchClientes}
        />
        <EditClienteModal
          open={editModalOpen}
          cliente={selectedCliente}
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
            placeholder="Buscar cliente..."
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
                Documento
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Razón Social
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Tipo Persona
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Agente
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
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : clientes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              clientes.map((cliente) => (
                <tr
                  key={cliente.clienteId}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{cliente.numeroDocumento}</td>
                  <td className="px-4 py-2">{cliente.razonSocial}</td>
                  <td className="px-4 py-2">
                    {cliente.tipoPersona === "J"
                      ? "Jurídica"
                      : cliente.tipoPersona === "N"
                      ? "Natural"
                      : ""}
                  </td>
                  <td className="px-4 py-2">
                    {comerciales.find((d) => d.id === cliente.subAgenteId)
                      ?.nombre || "--"}
                  </td>
                  <td className="px-4 py-2">{cliente.telefono}</td>
                  <td className="px-4 py-2">{cliente.email}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        cliente.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {cliente.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedCliente(cliente);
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
                        setClienteToDelete(cliente);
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
      {/* Modal eliminar */}
      <DeleteClienteModal
        open={deleteModalOpen}
        cliente={clienteToDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setClienteToDelete(null);
        }}
        onConfirm={handleDeleteCliente}
      />
    </div>
  );
}
