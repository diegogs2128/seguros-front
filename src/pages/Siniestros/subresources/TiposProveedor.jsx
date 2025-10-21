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
    placeholder: "Ej. Taller mecánico",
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
  TipoProveedorId: id,
  Nombre: form.nombre,
});

export default function TiposProveedorCatalogo() {
  return (
    <CatalogoManager
      title="Tipos de proveedor"
      description="Administra los tipos de proveedores involucrados en la atención de siniestros."
      resource="TiposProveedor"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={columns}
      idKeyCandidates={["tipoProveedorId", "TipoProveedorId"]}
    />
  );
}
