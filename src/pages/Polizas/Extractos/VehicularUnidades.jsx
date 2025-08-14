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

export default function VehicularUnidades({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Vehicular Unidades"
      columns={columns}
      modulo="VEHICULAR_UNIDADES"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
