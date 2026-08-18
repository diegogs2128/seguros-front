import React, { useEffect, useState } from "react";
import ApiService from "../../../services/api";
import EditPolizaModal from "../Registro/Edit";
import ViewPolizaModal from "./VerPoliza";
import {
  CurrencyDollarIcon,
  DocumentTextIcon,
  FolderIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
export default function PolizaList() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailContext = location.state?.emailContext;

  const [polizas, setPolizas] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedPoliza, setSelectedPoliza] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [polizaToDelete, setPolizaToDelete] = useState(null);
  const [polizaLoading, setPolizaLoading] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const handleNuevo = () => {
    navigate("/poliza/registro");
  };

  const loadPolizas = async () => {
    setLoading(true);
    try {
      const { data, total: totalItems } = await ApiService.get("/Poliza", {
        page,
        pageSize,
        search,
      });
      setPolizas(data);
      setTotal(totalItems);
    } catch {
      setPolizas([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPolizas();
  }, [page, search]);

  const handleEliminarPoliza = async (idPoliza) => {
    const result = await Swal.fire({
      title: "¿Eliminar póliza?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await ApiService.delete(`/Poliza/Eliminar/${idPoliza}`);

        await loadPolizas();
        Swal.fire(
          "Eliminado",
          "La poliza ha sido eliminado correctamente.",
          "success"
        );
      } catch (error) {
        Swal.fire("Error", error.response.data.message, "error");
      }
    }
  };

  const handleView = async (p) => {
    setPolizaLoading(true);
    try {
      await ObtenerVerPoliza(p.id);
      setViewModalOpen(true);
    } finally {
      setPolizaLoading(false);
    }
  };

  const ObtenerVerPoliza = async (id) => {
    const { data } = await ApiService.get("/Poliza/VerPoliza", {
      Id: id,
    });
    setSelectedPoliza(data);
  };

  const ObtenerPoliza = async (id) => {
    const { data } = await ApiService.get("/Poliza/ObtenerPorId", {
      Id: id,
    });
    setSelectedPoliza(data);
  };

  const handleEdit = async (p) => {
    setPolizaLoading(true);
    try {
      await ObtenerPoliza(p.id);
      setEditModalOpen(true);
    } catch (e) {
      alert("No se pudo cargar la póliza. Intente de nuevo.");
    }
    setPolizaLoading(false);
  };

  const handlePrimas = (poliza) => {
    navigate(`/polizas/${poliza.id}/primas`, { state: { emailContext } });
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      {emailContext && (
        <div className="mb-4 bg-violet-100 border-l-4 border-violet-500 p-4 rounded-md">
          <p className="text-sm text-violet-700 font-semibold">
            Gestionando correo: <span className="font-normal">{emailContext.subject || "(Sin asunto)"}</span>
          </p>
          <p className="text-xs text-violet-600 mt-1">
            Seleccione la póliza correspondiente haciendo clic en el icono de Primas (💲) para registrar el movimiento.
          </p>
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Pólizas</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          onClick={handleNuevo}>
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
        <table className="min-w-[700px] w-full bg-white divide-y divide-gray-200 text-sm">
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
                Ejecutivo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Inicio Vigencia
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Fin Vigencia
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Estado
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
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{p.numero}</td>
                  <td className="px-4 py-2">{p.razonSocial}</td>
                  <td className="px-4 py-2">{p.companiaNombre}</td>
                  <td className="px-4 py-2">{p.nombreProducto}</td>
                  <td className="px-4 py-2">{p.ramoNombre}</td>
                  <td className="px-4 py-2">{p.ejecutivo || "-"}</td>
                  <td className="px-4 py-2">
                    {p.fechaInicioVigencia.substring(0, 10)}
                  </td>
                  <td className="px-4 py-2">
                    {p.fechaFinVigencia.substring(0, 10)}
                  </td>
                  <td className="px-4 py-2">{p.polizaEstado}</td>
                  <td className="px-4 py-2">
                    <div className="flex">
                      {/* Comisiones */}
                      <button
                        className="relative group p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                        onClick={() => handlePrimas(p)}>
                        <CurrencyDollarIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Primas
                        </span>
                      </button>
                      {/* Extractos */}
                      <button
                        className="relative group p-1 text-amber-600 hover:bg-amber-50 rounded"
                        onClick={() => navigate(`/polizas/${p.id}/extractos`)}>
                        <DocumentTextIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Extractos
                        </span>
                      </button>
                      {/* Documentos */}
                      <button
                        className="relative group p-1 text-blue-600 hover:bg-blue-50 rounded"
                        onClick={() => navigate(`/documentos/poliza/${p.id}`)}>
                        <FolderIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Documentos
                        </span>
                      </button>
                      {/* Siniestros */}
                      <button
                        className="relative group p-1 text-rose-600 hover:bg-rose-50 rounded"
                        onClick={() => {
                          /* lógica de siniestros */
                        }}>
                        <ExclamationTriangleIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Siniestros
                        </span>
                      </button>
                      {/* Renovar */}
                      <button
                        className="relative group p-1 text-teal-600 hover:bg-teal-50 rounded"
                        onClick={() => navigate(`/polizas/${p.id}/renovacion`)}>
                        <ArrowPathIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Renovar
                        </span>
                      </button>
                      {/* Ver */}
                      <button
                        className="relative group p-1 text-gray-600 hover:bg-gray-100 rounded"
                        onClick={() => handleView(p)}>
                        <EyeIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Ver
                        </span>
                      </button>
                      {/* Editar */}
                      <button
                        className="relative group p-1 text-blue-600 hover:bg-blue-50 rounded"
                        onClick={() => handleEdit(p)}>
                        <PencilSquareIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Editar
                        </span>
                      </button>
                      {/* Eliminar */}
                      <button
                        className="relative group p-1 text-red-600 hover:bg-red-50 rounded"
                        onClick={() => handleEliminarPoliza(p.id)}>
                        <TrashIcon className="w-5 h-5" />
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -top-8
                      bg-black text-white text-xs rounded px-2 py-1
                      opacity-0 group-hover:opacity-100 pointer-events-none
                      transition-all duration-200 z-10 whitespace-nowrap">
                          Eliminar
                        </span>
                      </button>
                    </div>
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
          disabled={page === 1}>
          {"<"}
        </button>
        <span className="mx-2 text-sm">
          Página {page} de {Math.ceil(total / pageSize) || 1}
        </span>
        <button
          className="px-2 py-1 bg-gray-100 rounded disabled:opacity-60"
          onClick={() => setPage(page + 1)}
          disabled={page * pageSize >= total}>
          {">"}
        </button>
      </div>
      <EditPolizaModal
        open={editModalOpen}
        poliza={selectedPoliza}
        onClose={() => setEditModalOpen(false)}
        onSaved={loadPolizas}
      />
      <ViewPolizaModal
        open={viewModalOpen}
        poliza={selectedPoliza}
        onClose={() => setViewModalOpen(false)}
      />
      {polizaLoading && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white px-4 py-2 rounded shadow-lg">
            Cargando póliza...
          </div>
        </div>
      )}
    </div>
  );
}
