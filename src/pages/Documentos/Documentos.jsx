import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusCircleIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";
import ModalDocumento from "./ModalDocumento";
import Swal from "sweetalert2";

export default function Documentos() {
  const { modulo, referenciaId } = useParams();
  const navigate = useNavigate();
  const [documentos, setDocumentos] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    loadDocumentos();
    loadTipos();
  }, [modulo, referenciaId]);

  const loadTipos = async () => {
    try {
      const { data } = await ApiService.get("/TipoArchivo/Obtener", {
        tipo: modulo,
      });
      setTipos(data || []);
    } catch {
      setTipos([]);
    }
  };

  const loadDocumentos = async () => {
    setLoading(true);
    try {
      const BASE_URL = "http://localhost:5078";
      const { data } = await ApiService.get("/Documento/Obtener", {
        moduloTipo: modulo,
        moduloReferenciaId: referenciaId,
      });
      const docs = data.map((d) => ({
        ...d,
        urlDescarga: `${BASE_URL}/${d.urlDescarga}`,
      }));

      setDocumentos(docs || []);
    } catch {
      setDocumentos([]);
    }
    setLoading(false);
  };

  const handleEditar = async (id) => {
    const { data } = await ApiService.get("/Documento/ObtenerPorId", { id });
    setSelected(data);
    setOpenModal(true);
  };

  const handleEliminar = async (id) => {
    const res = await Swal.fire({
      title: "¿Eliminar documento?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (res.isConfirmed) {
      await ApiService.delete(`/Documento/Eliminar/${id}`);
      await loadDocumentos();
      Swal.fire("Eliminado", "El documento ha sido eliminado.", "success");
    }
  };

  const handleNuevo = () => {
    setSelected(null);
    setOpenModal(true);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="py-8 text-center text-lg">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="max-w-12xl mx-auto bg-white rounded-2xl p-8 shadow-xl">
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Documentos <span className="text-slate-700">– {modulo}</span>
        </h2>
        <button
          className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold transition"
          onClick={handleNuevo}
        >
          <PlusCircleIcon className="w-5 h-5" /> Nuevo Documento
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl shadow border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Archivo</th>
              <th className="px-4 py-3">Observación</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {documentos.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-slate-400">
                  Sin documentos.
                </td>
              </tr>
            ) : (
              documentos.map((d) => (
                <tr
                  key={d.idDocumento}
                  className="hover:bg-slate-50 border-b border-slate-100"
                >
                  <td className="px-4 py-3">{d.tipo}</td>
                  <td className="px-4 py-3">{d.nombre}</td>
                  <td className="px-4 py-3">{d.observacion}</td>
                  <td className="px-4 py-3">
                    {d.fecha && d.fecha.substring(0, 10)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <a
                        href={d.urlDescarga}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded hover:bg-slate-200 text-indigo-600"
                        title="Descargar"
                      >
                        <DocumentArrowDownIcon className="w-5 h-5" />
                      </a>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar"
                        onClick={() => handleEditar(d.idDocumento)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-red-600"
                        title="Eliminar"
                        onClick={() => handleEliminar(d.idDocumento)}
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
      </div>
      <ModalDocumento
        open={openModal}
        onClose={() => setOpenModal(false)}
        onSaved={loadDocumentos}
        documento={selected}
        tipos={tipos}
        modulo={modulo}
        referenciaId={referenciaId}
      />
    </div>
  );
}
