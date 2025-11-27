import React, { useEffect, useState } from "react";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/api";
import CreateSiniestroWizard from "./CreateWizard";

export default function EditSiniestro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [estadoOpciones, setEstadoOpciones] = useState([]);
  const [detalle, setDetalle] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [detalleResponse, estadosResponse] = await Promise.all([
          ApiService.get(`/Siniestro/${id}`),
          ApiService.get("/SiniestroEstado/Obtener"),
        ]);
        debugger;
        setDetalle(detalleResponse?.data || detalleResponse);
        setEstadoOpciones(estadosResponse?.data || estadosResponse || []);
      } catch (err) {
        console.error("Error cargando detalle de siniestro", err);
        setError(
          err?.response?.data?.message ||
            "No se pudo cargar la información del siniestro."
        );
      }
      setLoading(false);
    };

    loadData();
  }, [id]);

  const handleCancel = () => navigate(-1);

  const handleSaved = () => {
    setSaving(false);
    navigate("/siniestro/lista");
  };

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-900 lg:p-6">
      {loading ? (
        <div className="flex flex-1 items-center justify-center text-slate-500">
          Cargando siniestro...
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="text-sm text-rose-600">{error}</p>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            onClick={handleCancel}
          >
            <ArrowLeftIcon className="h-5 w-5" /> Volver
          </button>
        </div>
      ) : (
        <CreateSiniestroWizard
          poliza={detalle?.poliza || detalle}
          initialData={detalle?.registro || detalle}
          estadoOpciones={estadoOpciones}
          mode="edit"
          siniestroId={id}
          onCancel={handleCancel}
          onSaved={handleSaved}
          saving={saving}
        />
      )}
    </div>
  );
}
