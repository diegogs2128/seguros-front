import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import { extractItems } from "./utils";
import { getPolizaDisplayValue } from "./createHelpers";

export default function CreateSiniestroModal({ open, onClose, onLookupSuccess }) {
  const [lookupValue, setLookupValue] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (!open) {
      setLookupValue("");
      setLookupError("");
      setLookupLoading(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const handleLookupSubmit = async (e) => {
    e.preventDefault();
    const value = lookupValue.trim();
    if (!value) {
      setLookupError("Ingrese el número de póliza");
      return;
    }

    setLookupError("");
    setLookupLoading(true);

    try {
      const response = await ApiService.get("/Poliza/BuscarPolizaSiniestro", {
        numero: value,
      });
      const items = extractItems(response);
      let selected = null;

      if (items.length) {
        selected =
          items.find((item) => {
            const numero = getPolizaDisplayValue(item, [
              "numero",
              "Numero",
              "numeroPoliza",
              "NumeroPoliza",
            ]);
            return String(numero || "").trim() === value;
          }) || items[0];
      } else if (response && typeof response === "object") {
        const candidate =
          response.data && typeof response.data === "object"
            ? response.data
            : response;
        if (candidate && !Array.isArray(candidate)) {
          selected = candidate;
        }
      }

      if (!selected) {
        setLookupError("No se encontró la póliza indicada");
        return;
      }

      const polizaId = getPolizaDisplayValue(selected, [
        "id",
        "Id",
        "polizaId",
        "PolizaId",
      ]);

      if (!polizaId) {
        setLookupError("La póliza encontrada no es válida");
        return;
      }

      setLookupValue("");
      onLookupSuccess?.(selected);
      onClose?.();
    } catch (err) {
      console.error("Error buscando póliza", err);
      setLookupError(
        err?.response?.data?.message ||
          "No fue posible consultar la póliza. Intente nuevamente"
      );
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
        <button
          className="absolute right-4 top-4 text-slate-400 transition hover:text-slate-600"
          onClick={onClose}
          type="button"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="mb-4 text-xl font-semibold text-slate-800 dark:text-slate-100">
          Nuevo siniestro
        </h2>
        <p className="mb-6 text-sm text-slate-500">
          Ingrese el número de póliza para continuar con el registro del siniestro.
        </p>
        <form onSubmit={handleLookupSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600">
              Número de póliza
            </label>
            <input
              type="text"
              value={lookupValue}
              onChange={(e) => setLookupValue(e.target.value)}
              className="form-input mt-1 w-full"
              placeholder="Ej. 123456"
            />
          </div>
          {lookupError && <p className="text-sm text-rose-500">{lookupError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              onClick={onClose}
              disabled={lookupLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              disabled={lookupLoading}
            >
              {lookupLoading ? "Verificando..." : "Verificar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
