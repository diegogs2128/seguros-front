import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Contrato/Obra", "Obligado", "Montos"];

export default function FianzaContrato({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Fianza Contrato"
      columns={columns}
      modulo="FIANZA_CONTRATO"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
