import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export default function DetalleAvisos() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openManual, setOpenManual] = useState(false);
  const [avisos, setAvisos] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [file, setFile] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  useEffect(() => {
    if (openManual) {
      loadAvisos();
    }
  }, [openManual, search]);

  useEffect(() => {
    loadDetalles();
  }, [id]);

  const loadAvisos = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get(
        "/PolizaPrima/ObtenerPrimasDetalleLiquidacion",
        {
          search,
        }
      );
      setAvisos(data || []);
    } catch {
      setAvisos([]);
    }
    setLoading(false);
  };

  const handleAgregarAvisos = async () => {
    try {
      await ApiService.post("/PreliquidacionComision/AgregarAvisos", {
        preliquidacionId: id,
        avisos: selected,
      });
      setOpenManual(false);
      setSelected([]);
      loadDetalles();
    } catch {
      // manejar error
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await ApiService.post(
      `/PreliquidacionComision/ImportarAvisos/${id}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    setFile(null);
    loadDetalles();
  };

  const loadDetalles = async () => {
    setLoadingDetalles(true);
    try {
      const { data } = await ApiService.get(
        "/PreliquidacionComision/ObtenerAvisos",
        {
          id,
        }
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
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Avisos de Cobranza – Preliquidación {id}
        </h2>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <button
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold transition"
          onClick={() => setOpenManual(true)}
        >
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
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow font-semibold"
          >
            Importar Excel
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-xl shadow border border-slate-200 mb-8">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left">Aviso</th>
              <th className="px-4 py-3 text-left">Cliente</th>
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
                <tr key={d.id} className="border-b last:border-0">
                  <td className="px-4 py-2">{d.numero}</td>
                  <td className="px-4 py-2">{d.cliente}</td>
                  <td className="px-4 py-2">
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-600"
                      title="Eliminar"
                      onClick={() => handleEliminar(d.id)}
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {openManual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 relative">
            <button
              className="absolute top-4 right-4"
              onClick={() => setOpenManual(false)}
            >
              ×
            </button>
            <h3 className="text-lg font-bold mb-4">Seleccionar Avisos</h3>
            <input
              type="text"
              className="form-input w-full mb-4"
              placeholder="Buscar aviso..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="overflow-auto max-h-96">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="px-4 py-2"></th>
                    <th className="px-4 py-2 text-left">Aviso</th>
                    <th className="px-4 py-2 text-left">Póliza</th>
                    <th className="px-4 py-2 text-left">Moneda</th>
                    <th className="px-4 py-2 text-left">Importe Neto</th>
                    <th className="px-4 py-2 text-left">% Comisión</th>
                    <th className="px-4 py-2 text-left">Monto Comisión</th>
                    <th className="px-4 py-2 text-left">Inicio Vigencia</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="text-center py-4">
                        Cargando...
                      </td>
                    </tr>
                  ) : avisos.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center py-4">
                        Sin resultados
                      </td>
                    </tr>
                  ) : (
                    avisos.map((a) => (
                      <tr
                        key={a.idPolizaPrima}
                        className="border-b last:border-0"
                      >
                        <td className="px-4 py-2">
                          <input
                            type="checkbox"
                            checked={selected.includes(a.idPolizaPrima)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelected([...selected, a.idPolizaPrima]);
                              } else {
                                setSelected(
                                  selected.filter((i) => i !== a.idPolizaPrima)
                                );
                              }
                            }}
                          />
                        </td>
                        <td className="px-4 py-2">{a.avisoCobranza}</td>
                        <td className="px-4 py-2">{a.numero}</td>
                        <td className="px-4 py-2">{a.moneda}</td>
                        <td className="px-4 py-2">{a.primaNeta}</td>
                        <td className="px-4 py-2">{a.porcentajeComision}</td>
                        <td className="px-4 py-2">{a.importeComision}</td>
                        <td className="px-4 py-2">{a.inicioVigencia}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button
                className="bg-gray-100 px-6 py-2 rounded"
                onClick={() => setOpenManual(false)}
              >
                Cancelar
              </button>
              <button
                className="bg-blue-600 text-white px-6 py-2 rounded font-semibold"
                onClick={handleAgregarAvisos}
              >
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
