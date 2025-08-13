import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { formatDate } from "../../../lib/utils";

export default function RenovarPoliza() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poliza, setPoliza] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPoliza = async () => {
      try {
        const { data } = await ApiService.get("/Poliza/ObtenerPorId", {
          Id: id,
        });
        setPoliza(data);
      } catch {
        setPoliza(null);
      } finally {
        setLoading(false);
      }
    };
    loadPoliza();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">Cargando...</div>
    );
  }

  if (!poliza) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <div className="text-red-600 font-bold mb-4">No se encontró la póliza.</div>
        <button
          onClick={() => navigate(-1)}
          className="bg-slate-100 rounded p-2 flex items-center gap-2"
        >
          <ArrowLeftIcon className="w-5 h-5" /> Volver
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Renovar póliza #{poliza.numero}
        </h2>
      </div>
      <p className="text-slate-700 mb-4">
        Vigente hasta el {formatDate(poliza.fechaFinVigencia)}.
      </p>
      <p className="text-slate-700">
        Aquí irá el formulario de renovación de la póliza.
      </p>
    </div>
  );
}
