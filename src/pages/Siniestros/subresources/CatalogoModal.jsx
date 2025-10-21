import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

const baseInputClasses =
  "form-input w-full border-slate-300 focus:border-blue-500 focus:ring-blue-500";

const renderInput = (field, value, onChange) => {
  const commonProps = {
    id: field.name,
    name: field.name,
    value: value ?? "",
    onChange: (event) => onChange(field.name, event.target.value),
    placeholder: field.placeholder,
    className: baseInputClasses,
    required: field.required,
    disabled: field.disabled,
  };

  switch (field.type) {
    case "textarea":
      return <textarea {...commonProps} rows={field.rows ?? 3} />;
    case "select":
      return (
        <select
          {...commonProps}
          value={value ?? ""}
          className={baseInputClasses}
        >
          <option value="">{field.placeholder ?? "Seleccione una opción"}</option>
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "checkbox":
      return (
        <input
          id={field.name}
          name={field.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(field.name, event.target.checked)}
          className="form-checkbox h-4 w-4 text-blue-600"
          disabled={field.disabled}
        />
      );
    case "number":
      return <input {...commonProps} type="number" />;
    default:
      return <input {...commonProps} type="text" />;
  }
};

export default function CatalogoModal({
  open,
  title,
  fields,
  form,
  onChange,
  onSubmit,
  onClose,
  loading = false,
  error = "",
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-lg p-6 relative">
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          type="button"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-gray-100 mb-4">
          {title}
        </h2>
        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">
            {error}
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name} className="flex flex-col gap-2">
              <label
                htmlFor={field.name}
                className="text-sm font-medium text-slate-700 dark:text-gray-200 flex items-center gap-2"
              >
                {field.label}
                {field.tooltip && (
                  <span className="text-xs font-normal text-slate-400">
                    {field.tooltip}
                  </span>
                )}
                {field.type === "checkbox" && renderInput(field, form[field.name], onChange)}
              </label>
              {field.type !== "checkbox" &&
                renderInput(field, form[field.name], onChange)}
            </div>
          ))}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
