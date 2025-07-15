import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
//import EditPolizaModal from "./Edit";
import CreatePolizaModal from "./Create";
//import ConfirmDeleteModal from "./Delete";

export default function PolizaList() {
  const [polizas, setPolizas] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedPoliza, setSelectedPoliza] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [polizaToDelete, setPolizaToDelete] = useState(null);

  const loadPolizas = async () => {
    setLoading(true);
    try {
      const res = await ApiService.get("/Poliza", {
        page,
        pageSize,
        search,
      });
      console.log(res.data);
      setPolizas(res.data);
      setTotal(res.total || 0);
    } catch {
      setPolizas([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPolizas();
  }, [page, search]);

  const handleDelete = async () => {
    if (!polizaToDelete) return;
    await ApiService.delete(`/Poliza/Eliminar/${polizaToDelete.polizaId}`);
    setDeleteModalOpen(false);
    loadPolizas();
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Pólizas</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          onClick={() => setModalOpen(true)}
        >
          Nueva Póliza
        </button>
      </div>
      <input
        className="form-input mb-4 w-full"
        placeholder="Buscar póliza, cliente, producto..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N°
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Cliente
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Companía
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Producto
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Ramo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Ejecutivo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Estado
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
                <td colSpan={8} className="text-center py-8">
                  Cargando...
                </td>
              </tr>
            ) : polizas.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8">
                  Sin resultados
                </td>
              </tr>
            ) : (
              polizas.map((p) => (
                <tr key={p.polizaId} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{p.numero}</td>
                  <td className="px-4 py-2">{p.razonSocial}</td>
                  <td className="px-4 py-2">{p.companiaNombre}</td>
                  <td className="px-4 py-2">{p.nombreProducto}</td>
                  <td className="px-4 py-2">{p.ramoNombre}</td>
                  <td className="px-4 py-2">{p.ejecutivo || "-"}</td>
                  <td className="px-4 py-2">{p.polizaEstado}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        p.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {p.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                      title="Editar"
                      onClick={() => {
                        setSelectedPoliza(p);
                        setEditModalOpen(true);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      className="p-1 text-red-600 hover:bg-red-100 rounded"
                      title="Eliminar"
                      onClick={() => {
                        setPolizaToDelete(p);
                        setDeleteModalOpen(true);
                      }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINACIÓN */}
      <div className="flex justify-end items-center mt-4 gap-2">
        <button
          className="px-2 py-1 bg-gray-100 rounded disabled:opacity-60"
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
        >
          {"<"}
        </button>
        <span className="mx-2 text-sm">
          Página {page} de {Math.ceil(total / pageSize) || 1}
        </span>
        <button
          className="px-2 py-1 bg-gray-100 rounded disabled:opacity-60"
          onClick={() => setPage(page + 1)}
          disabled={page * pageSize >= total}
        >
          {">"}
        </button>
      </div>

      {/* 
      <CreatePolizaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadPolizas}
      />
    
        <EditPolizaModal
        open={editModalOpen}
        poliza={selectedPoliza}
        onClose={() => setEditModalOpen(false)}
        onSaved={loadPolizas}
      />
      <ConfirmDeleteModal
        open={deleteModalOpen}
        title="¿Eliminar póliza?"
        message={
          polizaToDelete
            ? `¿Deseas eliminar la póliza N° ${polizaToDelete.numero}?`
            : ""
        }
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />*/}
    </div>
  );
}
