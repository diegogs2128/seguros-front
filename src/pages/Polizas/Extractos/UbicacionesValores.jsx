import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Edificación", "Contenido", "Mercadería", "Direcciones"];

export default function UbicacionesValores({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Ubicaciones Valores"
      columns={columns}
      modulo="UBICACIONES_VALORES"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
