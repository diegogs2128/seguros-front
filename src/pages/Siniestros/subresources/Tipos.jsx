import React, { useEffect, useMemo, useState } from "react";
import CatalogoManager from "./CatalogoManager";
import ApiService from "../../../services/api";
import { extractItems, normalizeCatalog, toNumberOrNull } from "../utils";

const initialForm = () => ({
  nombre: "",
  ramoId: "",
});

const columns = (ramos) => [
  {
    key: "nombre",
    header: "Nombre",
    render: (item) => item?.nombre ?? item?.Nombre ?? "-",
  },
  {
    key: "ramoId",
    header: "Ramo",
    render: (item) => {
      const id = item?.ramoId ?? item?.RamoId;
      if (!id) return "-";
      const match = ramos.find((ramo) => Number(ramo.value) === Number(id));
      return match?.label ?? `ID ${id}`;
    },
  },
];

const mapItemToForm = (item = {}) => ({
  nombre: item?.nombre ?? item?.Nombre ?? "",
  ramoId: item?.ramoId ?? item?.RamoId ?? "",
});

const toCreatePayload = (form) => ({
  Nombre: form.nombre,
  RamoId: toNumberOrNull(form.ramoId),
});

const toUpdatePayload = (form, id) => ({
  SiniestroTipoId: id,
  Nombre: form.nombre,
  RamoId: toNumberOrNull(form.ramoId),
});

export default function TiposCatalogo() {
  const [ramoOptions, setRamoOptions] = useState([]);

  useEffect(() => {
    const fetchRamos = async () => {
      try {
        const response = await ApiService.get("/Ramos", { pageSize: 200 });
        const items = extractItems(response);
        const options = normalizeCatalog(items, {
          idKey: "id",
          labelKey: "nombre",
        }).map((item) => ({
          value: item.id,
          label: item.nombre,
        }));
        setRamoOptions(options);
      } catch (error) {
        console.error("No se pudieron obtener los ramos", error);
        setRamoOptions([]);
      }
    };
    fetchRamos();
  }, []);

  const fields = useMemo(
    () => [
      {
        name: "nombre",
        label: "Nombre *",
        placeholder: "Ej. Robo",
        required: true,
      },
      {
        name: "ramoId",
        label: "Ramo",
        type: "select",
        options: ramoOptions,
        placeholder: "Seleccione un ramo (opcional)",
      },
    ],
    [ramoOptions]
  );

  const resolvedColumns = useMemo(() => columns(ramoOptions), [ramoOptions]);

  return (
    <CatalogoManager
      title="Tipos de siniestro"
      description="Configura las categorías disponibles para clasificar siniestros."
      resource="Tipos"
      initialForm={initialForm}
      mapItemToForm={mapItemToForm}
      toCreatePayload={toCreatePayload}
      toUpdatePayload={toUpdatePayload}
      fields={fields}
      columns={resolvedColumns}
      idKeyCandidates={["siniestroTipoId", "SiniestroTipoId"]}
    />
  );
}
