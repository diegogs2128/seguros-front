import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = ["Caja/Local", "Valor", "Medidas de seguridad"];

export default function RoboAsaltoValores({ polizaId }) {
  return (
    <ExtractoLayout
      title="Robo y Asalto de Valores"
      columns={columns}
      modulo="ROBO_ASALTO_VALORES"
      polizaId={polizaId}
    />
  );
}
