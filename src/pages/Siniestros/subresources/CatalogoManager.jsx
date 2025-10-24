import React, { useEffect, useMemo, useState } from "react";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { extractItems } from "../utils";
import CatalogoModal from "./CatalogoModal";

const buildIdResolver = (candidates = []) => {
  const normalized = Array.isArray(candidates) ? candidates : [candidates];
  return (item = {}) => {
    for (const key of normalized) {
      const value = item?.[key];
      if (value !== undefined && value !== null) return value;
      const altKey =
        typeof key === "string" && key.length > 0
          ? `${key[0].toUpperCase()}${key.slice(1)}`
          : null;
      if (altKey && item?.[altKey] !== undefined && item?.[altKey] !== null) {
        return item[altKey];
      }
    }
    if (item?.id !== undefined && item?.id !== null) return item.id;
    if (item?.Id !== undefined && item?.Id !== null) return item.Id;
    return undefined;
  };
};

export default function CatalogoManager({
  title,
  description,
  resource,
  initialForm,
  mapItemToForm,
  toCreatePayload,
  toUpdatePayload,
  columns,
  fields,
  idKeyCandidates = [],
  listParams = { pageSize: 200 },
}) {
  const resolveId = useMemo(
    () => buildIdResolver(idKeyCandidates),
    [idKeyCandidates]
  );

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() =>
    typeof initialForm === "function" ? initialForm() : { ...initialForm }
  );
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [listError, setListError] = useState("");

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    setListError("");
    try {
      const response = await ApiService.get(
        `/SiniestroCatalogo/${resource}`,
        listParams
      );
      setItems(extractItems(response));
    } catch (error) {
      console.error(
        `No se pudieron obtener los registros de ${resource.toLowerCase()}`,
        error
      );
      setItems([]);
      setListError(
        "No se pudo cargar la información. Intente nuevamente más tarde."
      );
    }
    setLoading(false);
  };

  const handleOpenCreate = () => {
    setEditing(null);
    setForm(
      typeof initialForm === "function" ? initialForm() : { ...initialForm }
    );
    setModalError("");
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditing(item);
    setForm(mapItemToForm(item));
    setModalError("");
    setModalOpen(true);
  };

  const handleDelete = async (item) => {
    const id = resolveId(item);
    if (id === undefined) return;
    const confirmed = window.confirm(
      "¿Eliminar el registro seleccionado? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;
    try {
      await ApiService.delete(`/SiniestroCatalogo/${resource}/Eliminar/${id}`);
      fetchItems();
    } catch (error) {
      console.error(`No se pudo eliminar ${title.toLowerCase()}`, error);
      alert(
        error?.response?.data?.message ||
          "No se pudo eliminar el registro. Intente nuevamente"
      );
    }
  };

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      if (editing) {
        const id = resolveId(editing);
        if (id === undefined) throw new Error("Identificador no disponible");
        await ApiService.put(
          `/SiniestroCatalogo/${resource}/Editar/`,
          toUpdatePayload(form, id)
        );
      } else {
        await ApiService.post(
          `/SiniestroCatalogo/${resource}/Crear`,
          toCreatePayload(form)
        );
      }
      setModalOpen(false);
      setEditing(null);
      setForm(
        typeof initialForm === "function" ? initialForm() : { ...initialForm }
      );
      fetchItems();
    } catch (error) {
      console.error(`No se pudo guardar ${title.toLowerCase()}`, error);
      setModalError(
        error?.response?.data?.message ||
          "No se pudo guardar la información. Revise los datos e intente nuevamente"
      );
    }
    setSaving(false);
  };

  const resolvedFields = useMemo(() => {
    const config = typeof fields === "function" ? fields(form) : fields;
    return (config ?? []).map((field) => ({
      ...field,
      type: field.type ?? "text",
    }));
  }, [fields, form]);

  const resolvedColumns = useMemo(
    () => (typeof columns === "function" ? columns(items) : columns) ?? [],
    [columns, items]
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-2xl">
              {description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            onClick={fetchItems}
            title="Recargar"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
            onClick={handleOpenCreate}
          >
            <PlusIcon className="w-5 h-5" />
            Nuevo
          </button>
        </div>
      </div>

      {listError && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-sm mb-4">
          {listError}
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
            <tr>
              {resolvedColumns.map((column) => (
                <th key={column.key} className="px-4 py-3 text-left font-semibold">
                  {column.header}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={resolvedColumns.length + 1} className="px-4 py-6 text-center text-slate-400">
                  Cargando información...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={resolvedColumns.length + 1} className="px-4 py-6 text-center text-slate-400">
                  No se encontraron registros.
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const id = resolveId(item);
                return (
                  <tr key={id ?? Math.random()} className="hover:bg-slate-50">
                    {resolvedColumns.map((column) => (
                      <td key={column.key} className="px-4 py-3">
                        {column.render ? column.render(item) : item[column.key]}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <TrashIcon className="w-4 h-4" />
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <CatalogoModal
        open={modalOpen}
        title={editing ? `Editar ${title.toLowerCase()}` : `Nuevo ${title.toLowerCase()}`}
        fields={resolvedFields}
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditing(null);
            setForm(
              typeof initialForm === "function" ? initialForm() : { ...initialForm }
            );
          }
        }}
        loading={saving}
        error={modalError}
      />
    </div>
  );
}
