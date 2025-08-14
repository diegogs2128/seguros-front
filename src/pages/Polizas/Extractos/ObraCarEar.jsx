import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Presupuesto", "Plazo", "Dirección", "Contratista"];

export default function ObraCarEar({ polizaId }) {
  return (
    <ExtractoLayout
      title="Obra CAR/EAR"
      columns={columns}
      modulo="OBRA_CAR_EAR"
      polizaId={polizaId}
    />
  );
}
