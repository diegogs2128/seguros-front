import React from "react";
import CatalogoManager from "./CatalogoManager";

const initialForm = () => ({
  nombre: "",
  esFinal: false,
});

const columns = [
  {
    key: "nombre",
    header: "Nombre",
    render: (item) => item?.nombre ?? item?.Nombre ?? "-",
  },
  {
    key: "esFinal",
    header: "¿Estado final?",
    render: (item) =>
      (item?.esFinal ?? item?.EsFinal) ? "Sí" : "No",
  },
];

const fields = () => [
  {
    name: "nombre",
    label: "Nombre *",
    placeholder: "Ej. Cerrado",
    required: true,
  },
  {
    name: "esFinal",
    label: "Marcar como estado final",
    type: "checkbox",
  },
];

const mapItemToForm = (item = {}) => ({
  nombre: item?.nombre ?? item?.Nombre ?? "",
  esFinal: Boolean(item?.esFinal ?? item?.EsFinal),
});

const toCreatePayload = (form) => ({
  Nombre: form.nombre,
  EsFinal: form.esFinal ? true : false,
});

const toUpdatePayload = (form, id) => ({
  SiniestroEstadoId: id,
  Nombre: form.nombre,
  EsFinal: form.esFinal ? true : false,
});

export default function EstadosCatalogo() {
  return (
    <CatalogoManager
      title="Estados de siniestro"
      description="Administra los estados disponibles para el ciclo de vida de un siniestro."
      resource="Estados"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={columns}
      idKeyCandidates={["siniestroEstadoId", "SiniestroEstadoId"]}
    />
  );
}
