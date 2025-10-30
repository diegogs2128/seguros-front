import React, { useState } from "react";
import {
  ArrowPathIcon,
  DocumentArrowDownIcon,
} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import ApiService from "../../services/api";

function downloadBase64File(base64, filename, contentType) {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i += 1) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function ReportePolizaSbs() {
  const today = new Date().toISOString().split("T")[0];
  const [fechaInicio, setFechaInicio] = useState(today);
  const [fechaFin, setFechaFin] = useState("");
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (event) => {
    event.preventDefault();

    if (!fechaInicio) {
      Swal.fire("Validación", "Debe seleccionar la fecha de inicio.", "warning");
      return;
    }

    if (fechaFin && fechaFin < fechaInicio) {
      Swal.fire(
        "Validación",
        "La fecha fin no puede ser menor a la fecha inicio.",
        "warning"
      );
      return;
    }

    const params = { fechaInicio };
    if (fechaFin) {
      params.fechaFin = fechaFin;
    }

    try {
      setDownloading(true);
      const response = await ApiService.get("/ReportePolizaSbs/Generar", params);
      const payload = response?.data ?? response;

      if (!payload?.archivoBase64) {
        const message =
          response?.message ||
          "No se pudo generar el archivo. Intente nuevamente más tarde.";
        Swal.fire("Aviso", message, "info");
        return;
      }

      const base64 = payload.archivoBase64;
      const filename = payload.nombreArchivo || "reporte_poliza_sbs.xlsx";
      const contentType =
        payload.contentType ||
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      downloadBase64File(base64, filename, contentType);
      const successMessage =
        response?.message || "Reporte generado correctamente.";
      Swal.fire("Éxito", successMessage, "success");
    } catch (error) {
      const message =
        error?.response?.data?.message || "No se pudo generar el reporte.";
      Swal.fire("Error", message, "error");
    } finally {
      setDownloading(false);
    }
  };

  const handleLimpiar = () => {
    setFechaInicio(today);
    setFechaFin("");
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-lg p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Reporte de pólizas SBS</h1>
        <p className="text-sm text-slate-500 mt-1">
          Seleccione un rango de fechas y descargue el reporte consolidado en
          formato Excel.
        </p>
      </div>

      <form
        onSubmit={handleDownload}
        className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-inner"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="fecha-inicio"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Fecha inicio
            </label>
            <input
              id="fecha-inicio"
              type="date"
              value={fechaInicio}
              max={fechaFin || undefined}
              onChange={(event) => setFechaInicio(event.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label
              htmlFor="fecha-fin"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Fecha fin (opcional)
            </label>
            <input
              id="fecha-fin"
              type="date"
              value={fechaFin}
              min={fechaInicio || undefined}
              onChange={(event) => setFechaFin(event.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-8">
          <button
            type="submit"
            disabled={downloading}
            className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-white font-semibold shadow transition-colors ${
              downloading
                ? "bg-indigo-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {downloading ? (
              <>
                <ArrowPathIcon className="w-5 h-5 animate-spin" />
                Generando...
              </>
            ) : (
              <>
                <DocumentArrowDownIcon className="w-5 h-5" />
                Descargar reporte
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLimpiar}
            className="px-5 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Limpiar
          </button>
        </div>
      </form>
    </div>
  );
}
