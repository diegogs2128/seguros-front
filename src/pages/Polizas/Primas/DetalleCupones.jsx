import { useParams, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import ApiService from "../../../services/api";
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  TrashIcon,
  PaperClipIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import ModalEditarCupon from "./ModalEditarCupon";

export default function DetalleCupones() {
  const { idPoliza, idAviso } = useParams();
  const navigate = useNavigate();
  const [cupones, setCupones] = useState([]);
  const [cabecera, setCabecera] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [cuponSeleccionado, setCuponSeleccionado] = useState(null);

  useEffect(() => {
    loadCupones();
  }, [idAviso]);

  const loadCupones = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get(
        "/PolizaCuota/ObtenerCuotasPorAviso",
        { idPoliza, idAviso }
      );
      debugger;
      setCabecera(data);
      setCupones(data.listaPrimasCuotas ?? []);
    } catch {
      setCabecera(null);
      setCupones([]);
    }
    setLoading(false);
  };

  const handleEditarCupon = async (idPolizaPrimaCuota) => {
    debugger;
    const { data } = await ApiService.get(
      "/PolizaCuota/ObtenerPrimaCuotaPorId",
      {
        idPrimaCuota: idPolizaPrimaCuota,
      }
    );
    setCuponSeleccionado(data);
    setOpenEditar(true);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="py-8 text-center text-lg">Cargando...</div>
      </div>
    );
  }

  if (!cabecera) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="py-8 text-center text-red-600 font-bold">
          No se encontraron cupones.
        </div>
        <div className="flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="bg-slate-100 rounded p-2 flex items-center gap-2"
          >
            <ArrowLeftIcon className="w-5 h-5" /> Volver
          </button>
        </div>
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
          Cupones Clientes{" "}
          <span className="text-slate-700">– Póliza {cabecera.numero}</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">PÓLIZA</div>
          <div className="font-bold text-lg text-slate-700">
            {cabecera.numero}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">
            CONTRATANTE
          </div>
          <div className="font-bold text-slate-700">{cabecera.razonSocial}</div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">
            AVISO COBRANZA
          </div>
          <div className="font-bold text-slate-700">
            {cabecera.avisoCobranza}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold">TIPO</div>
          <div className="font-bold text-slate-700">{cabecera.tipo}</div>
        </div>
      </div>

      {/* Tabla de cupones */}
      <div className="overflow-x-auto rounded-xl shadow border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3">NRO CUPÓN</th>
              <th className="px-4 py-3">IMPORTE</th>
              <th className="px-4 py-3">MONEDA</th>
              <th className="px-4 py-3">EMISIÓN</th>
              <th className="px-4 py-3">VENCIMIENTO</th>
              <th className="px-4 py-3">ESTADO</th>
              <th className="px-4 py-3">FECHA PAGO</th>
              <th className="px-4 py-3">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {cupones.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-6 text-slate-400">
                  No hay cupones para este aviso.
                </td>
              </tr>
            ) : (
              cupones.map((c) => (
                <tr
                  key={c.idPolizaPrimaCuota}
                  className="hover:bg-slate-50 transition border-b border-slate-100"
                >
                  <td className="px-4 py-3">{c.numeroCupon}</td>
                  <td className="px-4 py-3">{c.importe}</td>
                  <td className="px-4 py-3">{c.moneda}</td>
                  <td className="px-4 py-3">
                    {c.fechaEmision && c.fechaEmision.substring(0, 10)}
                  </td>
                  <td className="px-4 py-3">
                    {" "}
                    {c.fechaVencimiento && c.fechaVencimiento.substring(0, 10)}
                  </td>
                  <td className="px-4 py-3">{c.estadoPago}</td>
                  <td className="px-4 py-3 text-center">
                    {!c.fechaPago ? (
                      <span className="inline-block bg-orange-500 text-white font-semibold px-4 py-1 rounded">
                        NO PAGADO
                      </span>
                    ) : (
                      <span className="inline-block bg-green-500 text-white font-semibold px-4 py-1 rounded">
                        {new Date(c.fechaPago).toLocaleDateString()}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-blue-600"
                        title="Adjuntar docs"
                      >
                        <PaperClipIcon className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar"
                        onClick={() => handleEditarCupon(c.idPolizaPrimaCuota)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>

                      <button
                        className="p-1 rounded hover:bg-slate-200 text-slate-600"
                        title="Ver"
                      >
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
      <ModalEditarCupon
        open={openEditar}
        cupon={cuponSeleccionado}
        onClose={() => setOpenEditar(false)}
        onSave={loadCupones}
      />
    </div>
  );
}
