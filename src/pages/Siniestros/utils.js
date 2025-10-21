const extractPayload = (response) => response?.data ?? response;

export const extractItems = (response) => {
  const payload = extractPayload(response);
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  return [];
};

export const extractTotal = (response, fallback = 0) => {
  const payload = extractPayload(response);
  if (typeof response?.total === "number") return response.total;
  if (typeof payload?.total === "number") return payload.total;
  if (typeof payload?.count === "number") return payload.count;
  if (typeof payload?.data?.total === "number") return payload.data.total;
  if (typeof payload?.items?.length === "number") return payload.items.length;
  return fallback;
};

export const normalizeCatalog = (items = [], { idKey = "id", labelKey = "nombre" } = {}) =>
  items
    .map((item) => {
      const id =
        item[idKey] ??
        item.siniestroEstadoId ??
        item.SiniestroEstadoId ??
        item.siniestroTipoId ??
        item.SiniestroTipoId ??
        item.causaSiniestroId ??
        item.CausaSiniestroId ??
        item.tipoDeducibleId ??
        item.TipoDeducibleId ??
        item.monedaId ??
        item.MonedaId ??
        item.tipoNotificacionJudicialId ??
        item.TipoNotificacionJudicialId ??
        item.proveedorSiniestroId ??
        item.ProveedorSiniestroId ??
        item.id ??
        item.Id;
      const nombre =
        item[labelKey] ??
        item.nombre ??
        item.Nombre ??
        item.descripcion ??
        item.Descripcion ??
        item.detalle ??
        item.Detalle ??
        item.codigo ??
        item.Codigo ??
        (id != null ? `ID ${id}` : "");
      if (id === undefined || id === null) return null;
      return { id, nombre };
    })
    .filter(Boolean);

export const toNumberOrNull = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const toDecimalOrNull = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const toBoolean = (value) => Boolean(value);

export const toDateTimeValue = (value) => {
  if (!value) return null;
  if (typeof value === "string" && value.includes("T")) {
    return value.length === 16 ? `${value}:00` : value;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.length === 10) {
    return `${value}T00:00:00`;
  }
  return value;
};

export const toInputDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.includes("T")) {
    return value.split("T")[0];
  }
  if (typeof value === "string" && value.length >= 10) {
    return value.slice(0, 10);
  }
  return "";
};

export const toInputDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    const iso = date.toISOString();
    return iso.slice(0, 16);
  }
  if (typeof value === "string" && value.includes("T")) {
    return value.slice(0, 16);
  }
  return "";
};

export const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    if (typeof value === "string" && value.includes("T")) {
      return value.split("T")[0];
    }
    return value;
  }
  return date.toLocaleDateString();
};

export const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "-";
  }
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

export const resolveLabel = (item, keyCandidates = []) => {
  for (const key of keyCandidates) {
    if (item?.[key] !== undefined && item?.[key] !== null) {
      return item[key];
    }
  }
  return undefined;
};
