import React from "react";
import ExtractoLayout from "./ExtractoLayout";

const columns = [
  "DNI",
  "Nombre",
  "Apellido Paterno",
  "Apellido Materno",
  "Sueldo",
  "Fecha de Nacimiento",
];

export default function PersonalNomina({ polizaId }) {
  return (
    <ExtractoLayout
      title="Personal Nómina"
      columns={columns}
      modulo="PERSONAL_NOMINA"
      polizaId={polizaId}
    />
  );
}
