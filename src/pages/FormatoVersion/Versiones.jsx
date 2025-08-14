import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/api";
import CreateVersionModal from "./Create";
import EditVersionModal from "./Edit";
import DeleteVersionModal from "./Delete";

export default function Versiones() {
  const { idFormato } = useParams();
  const navigate = useNavigate();
  const [versiones, setVersiones] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    loadVersiones();
  }, [idFormato, page, pageSize]);

  const loadVersiones = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/FormatoVersion", {
        idFormato,
        page,
        pageSize,
      });
      setVersiones(response.data || response);
      setTotal(response.total || 0);
    } catch (err) {
      setVersiones([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const handleCreateSaved = () => {
    setModalOpen(false);
    loadVersiones();
  };

  const handleEditSaved = () => {
    setEditModalOpen(false);
    setSelected(null);
    loadVersiones();
  };

  const handleDeleteSaved = () => {
    setDeleteModalOpen(false);
    setSelected(null);
    loadVersiones();
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition mr-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">Versiones</h1>
        <button
          className="ml-auto flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" /> Nueva
        </button>
        <CreateVersionModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={handleCreateSaved}
          idFormato={idFormato}
        />
        <EditVersionModal
          open={editModalOpen}
          version={selected}
          onClose={() => setEditModalOpen(false)}
          onSave={handleEditSaved}
        />
        <DeleteVersionModal
          open={deleteModalOpen}
          version={selected}
          onClose={() => setDeleteModalOpen(false)}
          onDeleted={handleDeleteSaved}
        />
      </div>
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Versión</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vigente</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Plantilla</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : versiones.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              versiones.map((v) => (
                <tr key={v.idFormatoVersion} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{v.version}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        v.esVigente ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {v.esVigente ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {v.plantillaUrl ? (
                      <a
                        href={v.plantillaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline"
                      >
                        Descargar
                      </a>
                    ) : (
                      ""
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar"
                        onClick={() => {
                          setSelected(v);
                          setEditModalOpen(true);
                        }}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-red-600"
                        title="Eliminar"
                        onClick={() => {
                          setSelected(v);
                          setDeleteModalOpen(true);
                        }}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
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
    </div>
  );
}

