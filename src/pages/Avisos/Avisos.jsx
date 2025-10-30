import React, { useEffect, useState } from "react";
import {
  PaperClipIcon,
  PencilSquareIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import { useNavigate } from "react-router-dom";
import ModalEditarAviso from "../Polizas/Primas/ModalEditarAviso";

export default function Avisos() {
  const navigate = useNavigate();
  const [avisos, setAvisos] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [avisoSeleccionado, setAvisoSeleccionado] = useState(null);

  const loadAvisos = async () => {
    setLoading(true);
    try {
      const { data, total: totalItems } = await ApiService.get(
        "/PolizaPrima/ObtenerPrimasLista",
        {
          page,
          pageSize,
          search,
        }
      );
      debugger;
      setAvisos(data || []);
      setTotal(totalItems || 0);
    } catch {
      setAvisos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAvisos();
  }, [page, search]);

  const handleEditar = async (idAviso) => {
    const { data } = await ApiService.get("/PolizaPrima/ObtenerPrimasPorId", {
      idPrima: idAviso,
    });
    setAvisoSeleccionado(data);
    setOpenEditar(true);
  };

  const handleVerCupones = (idAviso) => {
    navigate(`/cupones/${idAviso}`);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h1 className="text-2xl font-bold mb-6">Avisos de Cobranza</h1>
      <input
        className="form-input mb-4 w-full"
        placeholder="Buscar aviso, póliza, cliente..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />
      <div className="overflow-x-auto rounded-xl shadow border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Póliza
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Aviso
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                T. Prima
              </th>              
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Motivo
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Prima neta
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Prima total
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Moneda
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Forma pago
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Vigencia desde
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Vigencia hasta
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-6">
                  Cargando...
                </td>
              </tr>
            ) : avisos.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-6 text-slate-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              avisos.map((a) => (
                <tr
                  key={a.idPolizaPrima}
                  className="hover:bg-slate-50 transition border-b border-slate-100">
                  <td className="px-4 py-3">{a.nroPoliza}</td>
                  <td className="px-4 py-3">{a.avisoCobranza}</td>
                  <td className="px-4 py-3">{a.tipo}</td>
                  <td className="px-4 py-3">{a.motivo}</td>
                  <td className="px-4 py-3">{a.primaNeta}</td>
                  <td className="px-4 py-3">{a.primaTotal}</td>
                  <td className="px-4 py-3">{a.moneda}</td>
                  <td className="px-4 py-3">{a.formaPago}</td>
                  <td className="px-4 py-3">
                    {a.inicioVigencia?.split("T")[0]}
                  </td>
                  <td className="px-4 py-3">{a.finVigencia?.split("T")[0]}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-blue-600"
                        title="Adjuntar documentos"
                        onClick={() =>
                          navigate(`/documentos/avisos/${a.idPolizaPrima}`)
                        }>
                        <PaperClipIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar aviso"
                        onClick={() => handleEditar(a.idPolizaPrima)}>
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-slate-600"
                        title="Ver cupones"
                        onClick={() => handleVerCupones(a.idPolizaPrima)}>
                        <EyeIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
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
      <ModalEditarAviso
        open={openEditar}
        aviso={avisoSeleccionado}
        onClose={() => setOpenEditar(false)}
        onSave={loadAvisos}
      />
    </div>
  );
}
