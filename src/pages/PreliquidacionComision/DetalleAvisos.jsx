import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import AvisosModal from "./AvisosModal";

export default function DetalleAvisos() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openManual, setOpenManual] = useState(false);
  const [file, setFile] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [loadingDetalles, setLoadingDetalles] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadDetalles();
  }, [search, page, id]);

  // Receives the selected avisos from the modal and sends them to the API
  const handleAgregarAvisos = async (avisosSeleccionados) => {
    try {
      await ApiService.post("/PreliquidacionAviso/Crear", {
        preliquidacionId: id,
        avisos: avisosSeleccionados,
      });
      setOpenManual(false);
      loadDetalles();
    } catch {
      // manejar error
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!file) return;
    debugger;
    const data = new FormData();
    data.append("IdPreLiquidacion", id);
    data.append("Archivo", file);
    await ApiService.post("/PreliquidacionAviso/ImportarAvisos", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setFile(null);
    loadDetalles();
  };

  const loadDetalles = async () => {
    setLoadingDetalles(true);
    try {
      const { data } = await ApiService.get(
        "/PreliquidacionAviso/ObtenerAvisosPorIdLiquidacion",
        { id, page, pageSize, search }
      );
      setDetalles(data || []);
    } catch {
      setDetalles([]);
    }
    setLoadingDetalles(false);
  };

  const handleEliminar = async (detalleId) => {
    await ApiService.delete(
      `/PreliquidacionComision/EliminarAviso/${detalleId}`
    );
    loadDetalles();
  };

  return (
    <div className="max-w-12xl mx-auto bg-white rounded-2xl p-8 shadow-lg">
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Avisos de Cobranza – Preliquidación
        </h2>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <button
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold transition"
          onClick={() => setOpenManual(true)}>
          <PlusCircleIcon className="w-5 h-5" /> Agregar Manualmente
        </button>
        <form onSubmit={handleImport} className="flex items-center gap-2">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files[0])}
            className="form-input"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow font-semibold">
            Importar Excel
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-xl shadow border border-slate-200 mb-8">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left">Aviso</th>
              <th className="px-4 py-3 text-left">Póliza</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Moneda</th>
              <th className="px-4 py-3 text-left">Prima Neta</th>
              <th className="px-4 py-3 text-left">%</th>
              <th className="px-4 py-3 text-left">Importe</th>
              <th className="px-4 py-3 text-left">Fecha Pago</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loadingDetalles ? (
              <tr>
                <td colSpan={3} className="text-center py-6 text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : detalles.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-6 text-slate-400">
                  Sin avisos agregados.
                </td>
              </tr>
            ) : (
              detalles.map((d) => (
                <tr key={d.idPolizaPrima} className="border-b last:border-0">
                  <td className="px-4 py-2">{d.avisoCobranza}</td>
                  <td className="px-4 py-2">{d.numero}</td>
                  <td className="px-4 py-2">{d.cliente}</td>
                  <td className="px-4 py-2">{d.moneda}</td>
                  <td className="px-4 py-2">{d.primaNeta}</td>
                  <td className="px-4 py-2">{d.porcentajeComision}</td>
                  <td className="px-4 py-2">{d.importeComision}</td>
                  <td className="px-4 py-2">{d.fechaPago.substring(0, 10)}</td>
                  <td className="px-4 py-2">
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-600"
                      title="Eliminar"
                      onClick={() => handleEliminar(d.idPolizaPrima)}>
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AvisosModal
        open={openManual}
        onClose={() => setOpenManual(false)}
        onAdd={handleAgregarAvisos}
      />
    </div>
  );
}
