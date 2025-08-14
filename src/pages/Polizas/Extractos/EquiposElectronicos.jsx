import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Equipo", "Valor"];

export default function EquiposElectronicos({ polizaId, plantillaUrl }) {
  return (
    <ExtractoLayout
      title="Equipos Electrónicos"
      columns={columns}
      modulo="EQUIPOS_ELECTRONICOS"
      polizaId={polizaId}
      plantillaUrl={plantillaUrl}
    />
  );
}
