import React, { useEffect, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowLeftIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import CreateFormatoModal from "./Create";
import EditFormatoModal from "./Edit";
import DeleteFormatoModal from "./Delete";

export default function Formatos() {
  const navigate = useNavigate();
  const [formatos, setFormatos] = useState([]);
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
    loadFormatos();
  }, [page, pageSize]);

  const loadFormatos = async () => {
    setLoading(true);
    try {
      const response = await ApiService.get("/FormatoAdjunto", {
        page,
        pageSize,
      });
      setFormatos(response.data || response);
      setTotal(response.total || 0);
    } catch (err) {
      setFormatos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const handleCreateSaved = () => {
    setModalOpen(false);
    loadFormatos();
  };

  const handleEditSaved = () => {
    setEditModalOpen(false);
    setSelected(null);
    loadFormatos();
  };

  const handleDeleteSaved = () => {
    setDeleteModalOpen(false);
    setSelected(null);
    loadFormatos();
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
        <h1 className="text-2xl font-bold text-slate-800">Formatos</h1>
        <button
          className="ml-auto flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" /> Nuevo
        </button>
        <CreateFormatoModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={handleCreateSaved}
        />
        <EditFormatoModal
          open={editModalOpen}
          formato={selected}
          onClose={() => setEditModalOpen(false)}
          onSave={handleEditSaved}
        />
        <DeleteFormatoModal
          open={deleteModalOpen}
          formato={selected}
          onClose={() => setDeleteModalOpen(false)}
          onDeleted={handleDeleteSaved}
        />
      </div>
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Activo</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : formatos.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              formatos.map((f) => (
                <tr key={f.idFormato} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{f.codigo}</td>
                  <td className="px-4 py-2">{f.nombre}</td>
                  <td className="px-4 py-2">{f.descripcion}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full font-semibold ${
                        f.activo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {f.activo ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-indigo-600"
                        title="Versiones"
                        onClick={() => navigate(`/formatos/${f.idFormato}/versiones`)}
                      >
                        <DocumentTextIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar"
                        onClick={() => {
                          setSelected(f);
                          setEditModalOpen(true);
                        }}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-red-600"
                        title="Eliminar"
                        onClick={() => {
                          setSelected(f);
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

