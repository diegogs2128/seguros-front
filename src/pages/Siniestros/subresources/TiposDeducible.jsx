import React from "react";
import CatalogoManager from "./CatalogoManager";

const initialForm = () => ({
  nombre: "",
  formula: "",
});

const columns = [
  {
    key: "nombre",
    header: "Nombre",
    render: (item) => item?.nombre ?? item?.Nombre ?? "-",
  },
  {
    key: "formula",
    header: "Fórmula",
    render: (item) => item?.formula ?? item?.Formula ?? "-",
  },
];

const fields = () => [
  {
    name: "nombre",
    label: "Nombre *",
    placeholder: "Ej. Porcentaje",
    required: true,
  },
  {
    name: "formula",
    label: "Fórmula",
    placeholder: "Expresión o referencia opcional",
  },
];

const mapItemToForm = (item = {}) => ({
  nombre: item?.nombre ?? item?.Nombre ?? "",
  formula: item?.formula ?? item?.Formula ?? "",
});

const toCreatePayload = (form) => ({
  Nombre: form.nombre,
  Formula: form.formula || null,
});

const toUpdatePayload = (form, id) => ({
  TipoDeducibleId: id,
  Nombre: form.nombre,
  Formula: form.formula || null,
});

export default function TiposDeducibleCatalogo() {
  return (
    <CatalogoManager
      title="Tipos de deducible"
      description="Gestiona los tipos de deducible disponibles para asociar a las coberturas de un siniestro."
      resource="TiposDeducible"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={columns}
      idKeyCandidates={["tipoDeducibleId", "TipoDeducibleId"]}
    />
  );
}
