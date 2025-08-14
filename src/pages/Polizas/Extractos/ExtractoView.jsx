import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ApiService from "../../../services/api";
import VehicularUnidades from "./VehicularUnidades";
import SoatPlacas from "./SoatPlacas";

const layouts = {
  VehicularUnidades,
  SoatPlacas,
};

export default function ExtractoView() {
  const { id: polizaId } = useParams();
  const [codigo, setCodigo] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFormato() {
      try {
        const data = await ApiService.getFormatoAdjunto(polizaId);
        setCodigo(data?.codigo || data?.Codigo || "");
      } catch {
        setCodigo("");
      } finally {
        setLoading(false);
      }
    }
    fetchFormato();
  }, [polizaId]);

  if (loading) {
    return <div className="p-6">Cargando...</div>;
  }

  if (!codigo) {
    return <div className="p-6">No se pudo obtener el formato.</div>;
  }

  if (codigo === "SIN_FORMATO") {
    return (
      <div className="p-6 bg-white rounded-xl shadow">
        No se requiere plantilla masiva.
      </div>
    );
  }

  const LayoutComponent = layouts[codigo];

  if (!LayoutComponent) {
    return (
      <div className="p-6 bg-white rounded-xl shadow">
        No existe layout para el código {codigo}.
      </div>
    );
  }

  return <LayoutComponent polizaId={polizaId} />;
}

