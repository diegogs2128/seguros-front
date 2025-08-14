import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Actividades", "Aforo/Ingresos", "Ubicaciones"];

export default function RcDeclaracion({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="RC Declaración"
      columns={columns}
      modulo="RC_DECLARACION"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
