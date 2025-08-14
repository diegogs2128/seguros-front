import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Rutas", "Flota", "Valores por embarque"];

export default function TransporteEmbarques({ polizaId }) {
  return (
    <ExtractoLayout
      title="Transporte Embarques"
      columns={columns}
      modulo="TRANSPORTE_EMBARQUES"
      polizaId={polizaId}
    />
  );
}
