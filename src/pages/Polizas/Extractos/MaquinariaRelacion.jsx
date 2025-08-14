import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = [
  "Marca",
  "Modelo",
  "N° Serie",
  "N° Motor",
  "Año",
  "Uso",
  "Valor",
];

export default function MaquinariaRelacion({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Maquinaria Relación"
      columns={columns}
      modulo="MAQUINARIA_RELACION"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
