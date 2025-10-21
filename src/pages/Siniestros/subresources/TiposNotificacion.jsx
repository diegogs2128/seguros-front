import React from "react";
import CatalogoManager from "./CatalogoManager";

const initialForm = () => ({
  nombre: "",
});

const columns = [
  {
    key: "nombre",
    header: "Nombre",
    render: (item) => item?.nombre ?? item?.Nombre ?? "-",
  },
];

const fields = () => [
  {
    name: "nombre",
    label: "Nombre *",
    placeholder: "Ej. Carta notarial",
    required: true,
  },
];

const mapItemToForm = (item = {}) => ({
  nombre: item?.nombre ?? item?.Nombre ?? "",
});

const toCreatePayload = (form) => ({
  Nombre: form.nombre,
});

const toUpdatePayload = (form, id) => ({
  TipoNotificacionJudicialId: id,
  Nombre: form.nombre,
});

export default function TiposNotificacionCatalogo() {
  return (
    <CatalogoManager
      title="Tipos de notificación judicial"
      description="Mantén actualizada la lista de notificaciones judiciales disponibles para un siniestro."
      resource="TiposNotificacionJudicial"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={columns}
      idKeyCandidates={[
        "tipoNotificacionJudicialId",
        "TipoNotificacionJudicialId",
      ]}
    />
  );
}
