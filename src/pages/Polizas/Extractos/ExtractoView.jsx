import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ApiService from "../../../services/api";
import VehicularUnidades from "./VehicularUnidades";
import SoatPlacas from "./SoatPlacas";
import MaquinariaRelacion from "./MaquinariaRelacion";
import PersonalNomina from "./PersonalNomina";
import UbicacionesValores from "./UbicacionesValores";
import RcDeclaracion from "./RcDeclaracion";
import ObraCarEar from "./ObraCarEar";
import EquiposElectronicos from "./EquiposElectronicos";
import TransporteEmbarques from "./TransporteEmbarques";
import ViajerosRelacion from "./ViajerosRelacion";
import RoboAsaltoValores from "./RoboAsaltoValores";
import FianzaContrato from "./FianzaContrato";
import HidrocarburosDetalle from "./HidrocarburosDetalle";

const layouts = {
  VEHICULAR_UNIDADES: VehicularUnidades,
  SOAT_PLACAS: SoatPlacas,
  MAQUINARIA_RELACION: MaquinariaRelacion,
  PERSONAL_NOMINA: PersonalNomina,
  UBICACIONES_VALORES: UbicacionesValores,
  RC_DECLARACION: RcDeclaracion,
  OBRA_CAR_EAR: ObraCarEar,
  EQUIPOS_ELECTRONICOS: EquiposElectronicos,
  TRANSPORTE_EMBARQUES: TransporteEmbarques,
  VIAJEROS_RELACION: ViajerosRelacion,
  ROBO_ASALTO_VALORES: RoboAsaltoValores,
  FIANZA_CONTRATO: FianzaContrato,
  HIDROCARBUROS_DETALLE: HidrocarburosDetalle,
};

export default function ExtractoView() {
  const { id: polizaId } = useParams();
  const [codigo, setCodigo] = useState("");
  const [plantillaUrl, setPlantillaUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFormato() {
      try {
        const data = await ApiService.get(
          `/FormatoAdjunto/Obtener/${polizaId}`
        );
        setCodigo(data?.data.codigo || "");
        setPlantillaUrl(data?.data.plantillaUrl || "");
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

  return <LayoutComponent polizaId={polizaId} plantillaUrl={plantillaUrl} />;
}
