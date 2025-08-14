import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Instalaciones", "Tanques", "Capacidades"];

export default function HidrocarburosDetalle({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Hidrocarburos Detalle"
      columns={columns}
      modulo="HIDROCARBUROS_DETALLE"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
