import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Nombres", "Fechas", "Destino", "Cobertura"];

export default function ViajerosRelacion({ polizaId }) {
  return (
    <ExtractoLayout
      title="Viajeros Relación"
      columns={columns}
      modulo="VIAJEROS_RELACION"
      polizaId={polizaId}
    />
  );
}
