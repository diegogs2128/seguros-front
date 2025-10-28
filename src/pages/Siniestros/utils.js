const getFirstMatchingValue = (item, keys) => {
  for (const key of keys) {
    if (item[key] !== undefined && item[key] !== null && item[key] !== "") {
      return item[key];
    }
  }
  return null;
};

export const extractItems = (response) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;

  const candidates = [
    response.data,
    response.items,
    response.records,
    response.result,
    response.lista,
    response.results,
    response.values,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  if (response.data && Array.isArray(response.data.data)) {
    return response.data.data;
  }

  return [];
};

export const normalizeCatalog = (items = []) => {
  const valueKeys = [
    "value",
    "id",
    "Id",
    "codigo",
    "Codigo",
    "siniestroEstadoId",
    "estadoSiniestroId",
    "siniestroTipoId",
    "tipoSiniestroId",
    "causaSiniestroId",
    "monedaId",
    "tipoDeducibleId",
    "deducibleId",
  ];

  const labelKeys = [
    "label",
    "nombre",
    "descripcion",
    "descripcionCorta",
    "razonSocial",
    "texto",
    "name",
    "Nombre",
    "Descripcion",
  ];

  return items
    .map((item) => {
      const value = getFirstMatchingValue(item, valueKeys);
      const label =
        getFirstMatchingValue(item, labelKeys) ??
        (value !== null ? String(value) : "");
      if (value === null) {
        return null;
      }
      return {
        value: String(value),
        label: String(label),
        raw: item,
      };
    })
    .filter(Boolean);
};

export const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const toDecimalOrNull = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const normalized = String(value).replace(/,/g, ".");
  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? null : parsed;
};

export const toDateTimeValue = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return `${trimmed}T00:00:00`;
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};
