import React from "react";
import CatalogoManager from "./CatalogoManager";

const initialForm = () => ({
  nombre: "",
  descripcion: "",
});

const columns = [
  {
    key: "nombre",
    header: "Nombre",
    render: (item) => item?.nombre ?? item?.Nombre ?? "-",
  },
  {
    key: "descripcion",
    header: "Descripción",
    render: (item) => item?.descripcion ?? item?.Descripcion ?? "-",
  },
];

const fields = () => [
  {
    name: "nombre",
    label: "Nombre *",
    placeholder: "Ej. Daños por agua",
    required: true,
  },
  {
    name: "descripcion",
    label: "Descripción",
    type: "textarea",
    placeholder: "Detalle adicional opcional",
  },
];

const mapItemToForm = (item = {}) => ({
  nombre: item?.nombre ?? item?.Nombre ?? "",
  descripcion: item?.descripcion ?? item?.Descripcion ?? "",
});

const toCreatePayload = (form) => ({
  Nombre: form.nombre,
  Descripcion: form.descripcion || null,
});

const toUpdatePayload = (form, id) => ({
  CausaSiniestroId: id,
  Nombre: form.nombre,
  Descripcion: form.descripcion || null,
});

export default function CausasCatalogo() {
  return (
    <CatalogoManager
      title="Causas de siniestro"
      description="Define las causas disponibles para asociar a los siniestros durante su registro."
      resource="Causas"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={columns}
      idKeyCandidates={["causaSiniestroId", "CausaSiniestroId"]}
    />
  );
}
