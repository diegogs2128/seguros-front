import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = [
  "Placa",
  "Marca",
  "Modelo",
  "N° Serie",
  "N° Motor",
  "Año",
  "Uso",
  "Valor",
  "Endosatario",
  "N° de documento Asegurado",
];

export default function SoatPlacas({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="SOAT Placas"
      columns={columns}
      modulo="SOAT_PLACAS"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
