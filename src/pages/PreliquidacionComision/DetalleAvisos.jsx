import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  TrashIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import AvisosModal from "./AvisosModal";
import ImportarPdfModal from "./ImportarPdfModal";
import Swal from "sweetalert2";
import { tomarArchivoCompartido } from "../../services/archivoCompartido";

export default function DetalleAvisos() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openManual, setOpenManual] = useState(false);
  const [openPdf, setOpenPdf] = useState(false);
  const [file, setFile] = useState(null);
  // PDF que el usuario mandó desde la bandeja de correos: al entrar a la
  // preliquidación elegida, el modal de importación se abre ya con el archivo.
  const [archivoDeCorreo, setArchivoDeCorreo] = useState(null);

  useEffect(() => {
    const compartido = tomarArchivoCompartido("liquidacion");
    if (compartido) {
      setArchivoDeCorreo(compartido.file);
      setOpenPdf(true);
    }
  }, []);
  const [detalles, setDetalles] = useState([]);
  const [loadingDetalles, setLoadingDetalles] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [importePreliquidacion, setImportePreliquidacion] = useState(0);
  const [totalAvisos, setTotalAvisos] = useState(0);
  const [importing, setImporting] = useState(false);

  const faltante = importePreliquidacion - totalAvisos;
  const estaCompleto = faltante <= 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    loadDetalles();
  }, [search, page, id]);

  useEffect(() => {
    const fetchPreliquidacion = async () => {
      try {
        const { data } = await ApiService.get(
          "/PreliquidacionComision/ObtenerImportePorId",
          { id }
        );

        setImportePreliquidacion(data || 0);
      } catch {
        setImportePreliquidacion(0);
      }
    };
    fetchPreliquidacion();
  }, [id]);

  // Receives the selected avisos from the modal and sends them to the API
  const handleAgregarAvisos = async (avisosSeleccionados) => {
    try {
      const sumaSeleccionados = avisosSeleccionados.reduce(
        (s, a) => s + Number(a.importeComision || 0),
        0
      );
      if (totalAvisos + sumaSeleccionados > importePreliquidacion) {
        alert(
          "El importe total de los avisos excede el importe de la preliquidación"
        );
        return;
      }
      await ApiService.post("/PreliquidacionAviso/Crear", {
        preliquidacionId: id,
        avisos: avisosSeleccionados,
      });
      setOpenManual(false);
      loadDetalles();
    } catch {
      // manejar error
    }
  };

  const handleImportaa = async (e) => {
    e.preventDefault();
    if (!file) return;
    if (totalAvisos >= importePreliquidacion) {
      alert("El importe total ya coincide con la preliquidación");
      return;
    }
    const data = new FormData();
    data.append("IdPreLiquidacion", id);
    data.append("Archivo", file);
    setImporting(true);
    try {
      await ApiService.post("/PreliquidacionAviso/ImportarAvisos", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFile(null);
      loadDetalles();
    } catch {
      // manejar error
    } finally {
      setImporting(false);
    }
  };


  const handleImport = async (e) => {
  e.preventDefault();
  if (!file) return;

  if (totalAvisos >= importePreliquidacion) {
    alert("El importe total ya coincide con la preliquidación");
    return;
  }

  const data = new FormData();
  data.append("IdPreLiquidacion", id);
  data.append("Archivo", file);

  setImporting(true);
  try {
    const resp = await ApiService.post(
      "/PreliquidacionAviso/ImportarAvisos",
      data,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    
     const api = resp.data; 
    await loadDetalles();
    const payload = api;
    if (payload?.archivoErroresBase64) {
      const base64 = payload.archivoErroresBase64;
      const filename = payload.nombreArchivo || "errores.xlsx";
      const contentType =
        payload.contentType ||
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      downloadBase64File(base64, filename, contentType);
    }

    setFile(null);
  } catch (err) {
    console.error(err);
  } finally {
    setImporting(false);
  }
};


  function downloadBase64File(base64, filename, contentType) {
    // convertir base64 a byte array
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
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



  const loadDetalles = async () => {
    setLoadingDetalles(true);
    try {
      const { data, total: totalItems } = await ApiService.get(
        "/PreliquidacionAviso/ObtenerAvisosPorIdLiquidacion",
        { id, page, pageSize, search }
      );
      setDetalles(data || []);
      setTotal(totalItems ?? (Array.isArray(data) ? data.length : 0));
      const suma = (data || []).reduce(
        (s, d) => s + Number(d.importeComision || 0),
        0
      );
      setTotalAvisos(suma);
    } catch {
      setDetalles([]);
      setTotal(0);
      setTotalAvisos(0);
    }
    setLoadingDetalles(false);
  };

  const handleEliminar = async (idPreliquidacionAviso) => {
    const res = await Swal.fire({
      title: "¿Eliminar aviso?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (res.isConfirmed) {
      await ApiService.delete(
        `/PreliquidacionAviso/Eliminar/${idPreliquidacionAviso}`
      );
      loadDetalles();
      Swal.fire("Eliminado", "El aviso ha sido eliminado.", "success");
    }
  };

  return (
    <div className="max-w-12xl mx-auto bg-white rounded-2xl p-8 shadow-lg">
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Avisos de Cobranza – Preliquidación
        </h2>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <button
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={() => setOpenManual(true)}
          disabled={totalAvisos >= importePreliquidacion}>
          <PlusCircleIcon className="w-5 h-5" /> Agregar Manualmente
        </button>
        <form onSubmit={handleImport} className="flex items-center gap-2">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files[0])}
            className="form-input"
            disabled={totalAvisos >= importePreliquidacion || importing}
          />
          <button
            type="submit"
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={totalAvisos >= importePreliquidacion || importing}>
            {importing ? (
              <>
                <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              "Importar Excel"
            )}
          </button>
        </form>
        <button
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded shadow font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={() => setOpenPdf(true)}
          disabled={totalAvisos >= importePreliquidacion}
        >
          <PlusCircleIcon className="w-5 h-5" /> Importar liquidación PDF
        </button>
      </div>

      <p className="mb-4 text-sm text-slate-600">
        Importe registrado: {totalAvisos.toFixed(2)} /{" "}
        {importePreliquidacion.toFixed(2)}
      </p>

      <div className="overflow-x-auto rounded-xl shadow border border-slate-200 mb-8">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3 text-left">Aviso</th>
              <th className="px-4 py-3 text-left">Póliza</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Moneda</th>
              <th className="px-4 py-3 text-left">Prima Neta</th>
              <th className="px-4 py-3 text-left">%</th>
              <th className="px-4 py-3 text-left">Importe</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loadingDetalles ? (
              <tr>
                <td colSpan={3} className="text-center py-6 text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : detalles.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-6 text-slate-400">
                  Sin avisos agregados.
                </td>
              </tr>
            ) : (
              detalles.map((d) => (
                <tr
                  key={d.idPreliquidacionAviso}
                  className="border-b last:border-0">
                  <td className="px-4 py-2">{d.avisoCobranza}</td>
                  <td className="px-4 py-2">{d.numero}</td>
                  <td className="px-4 py-2">{d.cliente}</td>
                  <td className="px-4 py-2">{d.moneda}</td>
                  <td className="px-4 py-2">{Number(d.primaNeta).toFixed(2)}</td>
                  <td className="px-4 py-2">{d.porcentajeComision}</td>
                  <td className="px-4 py-2">{Number(d.importeComision).toFixed(2)}</td>
                  <td className="px-4 py-2">
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-600"
                      title="Eliminar"
                      onClick={() => handleEliminar(d.idPreliquidacionAviso)}>
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr
              className={
                estaCompleto
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }>
              <td colSpan={6} className="px-4 py-2 text-right font-semibold">
                Total
              </td>
              <td className="px-4 py-2 font-semibold">
                {totalAvisos.toFixed(2)}
              </td>
              <td colSpan={2} className="px-4 py-2">
                {estaCompleto
                  ? "Completo"
                  : `Faltan ${Math.abs(faltante).toFixed(2)}`}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
        <span className="text-sm text-slate-600">
          Página {page} de {totalPages}
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Anterior
          </button>
          <button
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>

      <AvisosModal
        open={openManual}
        onClose={() => setOpenManual(false)}
        onAdd={handleAgregarAvisos}
      />
      <ImportarPdfModal
        open={openPdf}
        onClose={() => setOpenPdf(false)}
        preliquidacionId={id}
        archivoInicial={archivoDeCorreo}
        onImported={(resp) => {
          loadDetalles();
          // El detalle importa: si se corrigieron primas existentes contra el documento
          // de la compañía, el usuario tiene que enterarse acá y no descubrirlo después.
          const d = resp?.data || {};
          const partes = [
            `${d.avisosCreados ?? 0} aviso(s) registrado(s)`,
            d.primasCreadas ? `${d.primasCreadas} prima(s) creada(s)` : null,
            d.primasCorregidas ? `${d.primasCorregidas} prima(s) corregida(s) con los importes del documento` : null,
          ].filter(Boolean);
          Swal.fire({
            icon: "success",
            title: "Importado",
            html: `${partes.join("<br>")}${
              (d.advertencias || []).length
                ? `<hr class="my-2"><div style="text-align:left;font-size:.85em">${d.advertencias.join("<br>")}</div>`
                : ""
            }`,
          });
        }}
      />
    </div>
  );
}
