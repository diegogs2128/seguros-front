import {
  ArrowLeftIcon,
  PaperClipIcon,
  PencilSquareIcon,
  EyeIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import ApiService from "../../../services/api";
import ModalEditarAviso from "./ModalEditarAviso";
import ModalNuevoAviso from "./ModalNuevoAviso";

export default function DetallePrimas() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const emailContext = location.state?.emailContext;

  const [primas, setPrimas] = useState([]);
  const [poliza, setPoliza] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [openNuevo, setOpenNuevo] = useState(false);
  const [avisoSeleccionado, setAvisoSeleccionado] = useState(null);

  useEffect(() => {
    loadPolizas();
  }, [id]);

  useEffect(() => {
    if (emailContext) {
      setOpenNuevo(true);
    }
  }, [emailContext]);
  const loadPolizas = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get("/PolizaPrima/ObtenerPorPoliza", {
        idPoliza: id,
      });
      setPoliza(data);
      setPrimas(data?.listaPrimas ?? []);
    } catch {
      setPoliza(null);
      setPrimas([]);
    }
    setLoading(false);
  };

  const handleEditar = async (idAviso) => {
    const { data } = await ApiService.get("/PolizaPrima/ObtenerPrimasPorId", {
      idPrima: idAviso,
    });
    setAvisoSeleccionado(data);
    setOpenEditar(true);
  };
  const handleNuevo = () => {
    setOpenNuevo(true);
  };
  const handleVerCupones = (idAviso) => {
    navigate(`/cupones/${idAviso}`);
  };
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="py-8 text-center text-lg">Cargando...</div>
      </div>
    );
  }

  if (!poliza) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="py-8 text-center text-red-600 font-bold">
          No se encontró la póliza.
        </div>
        <div className="flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="bg-slate-100 rounded p-2 flex items-center gap-2">
            <ArrowLeftIcon className="w-5 h-5" /> Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-12xl mx-auto bg-white rounded-2xl p-8 shadow-xl">
      {/* Barra superior */}
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Avisos de Cobranza{" "}
          <span className="text-slate-700">– Póliza {poliza.numero}</span>
        </h2>
        <button
          className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold transition"
          onClick={handleNuevo}>
          <PlusCircleIcon className="w-5 h-5" /> Nuevo Aviso
        </button>
      </div>

      {/* Cabecera tipo cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">PÓLIZA</div>
          <div className="font-bold text-lg text-slate-700">
            {poliza.numero}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">
            CONTRATANTE
          </div>
          <div className="font-bold text-slate-700">{poliza.razonSocial}</div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">COMPAÑÍA</div>
          <div className="font-bold text-slate-700">
            {poliza.companiaNombre}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">PRODUCTO</div>
          <div className="font-bold text-slate-700">
            {poliza.nombreProducto}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl shadow border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                AVISO COBRO
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                T. PRIMA
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                MOTIVO
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                PRIMA NETA
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                PRIMA TOTAL
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                MONEDA
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                FORMA PAGO
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                VIGENCIA DESDE
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                VIGENCIA HASTA
              </th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">
                ACCIONES
              </th>
            </tr>
          </thead>
          <tbody>
            {primas.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-6 text-slate-400">
                  No hay avisos de cobranza para esta póliza.
                </td>
              </tr>
            ) : (
              primas.map((a) => (
                <tr
                  key={a.idPolizaPrima}
                  className="hover:bg-slate-50 transition border-b border-slate-100">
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
                        title="Editar cupón"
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
      <ModalEditarAviso
        open={openEditar}
        aviso={avisoSeleccionado}
        onClose={() => setOpenEditar(false)}
        onSave={loadPolizas}
      />
      <ModalNuevoAviso
        open={openNuevo}
        idPoliza={id}
        onClose={() => setOpenNuevo(false)}
        onSave={loadPolizas}
        emailContext={emailContext}
      />
    </div>
  );
}
