import React, { useEffect, useRef, useState } from "react";
import ApiService from "../../services/api";
import {
  ArrowPathIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

/**
 * Importación del PDF de liquidación de la compañía.
 *
 * El formato lo reconoce el backend a partir del contenido del documento (hoy
 * Crecer/Sanitas y RIMAC), y valida que corresponda a la compañía de la preliquidación.
 *
 * Flujo en dos pasos, espejo del backend:
 *   1. AnalizarPdf  -> vista previa conciliada, no escribe nada.
 *   2. ConfirmarPdf -> registra los avisos, solo si todo quedó resuelto.
 *
 * Estados por línea:
 *   CASADA        el aviso ya existe como prima              -> se asocia
 *   CREAR_PRIMA   se resolvió la póliza (por RUC o número)   -> se creará la prima
 *   AMBIGUA       varias candidatas                          -> el usuario elige aquí
 *   SIN_POLIZA    no se pudo resolver la póliza              -> bloquea la confirmación
 *   YA_IMPORTADA  el documento ya entró en otra liquidación  -> se omite
 *
 * Una línea CASADA puede además traer diferencias: el aviso coincide pero los importes
 * cargados no son los del documento. El documento es el dato verídico —es lo que la
 * compañía va a pagar, y lo cargado suele venir de digitación manual—, así que la
 * corrección viene marcada; el usuario puede rechazarla campo por campo.
 */

const ESTILO_ESTADO = {
  CASADA: "bg-green-100 text-green-700",
  CREAR_PRIMA: "bg-blue-100 text-blue-700",
  AMBIGUA: "bg-amber-100 text-amber-700",
  SIN_POLIZA: "bg-red-100 text-red-700",
  YA_IMPORTADA: "bg-slate-200 text-slate-500",
};

const TEXTO_ESTADO = {
  CASADA: "Casada",
  CREAR_PRIMA: "Se creará prima",
  AMBIGUA: "Elegir póliza",
  SIN_POLIZA: "Sin póliza",
  YA_IMPORTADA: "Ya importada",
};

// Tipos de línea de RIMAC. Los extornos devuelven comisión ya pagada y llegan en
// negativo; en algunos documentos son más de la mitad de las líneas, así que conviene
// que se distingan de un vistazo.
const TEXTO_TIPO = {
  COMI: "Comisión",
  EXTR: "Extorno",
  EXMO: "Extorno",
};

const num = (v) => Number(v ?? 0).toFixed(2);

export default function ImportarPdfModal({ open, onClose, preliquidacionId, onImported, archivoInicial }) {
  const [file, setFile] = useState(null);
  const [analisis, setAnalisis] = useState(null);
  const [lineas, setLineas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const refTodas = useRef(null);

  // Estado intermedio del interruptor cuando el usuario destildó algunas: no es ni "todas"
  // ni "ninguna", y la casilla lo tiene que mostrar. En HTML solo se puede desde JS.
  const marcadas = lineas.reduce(
    (n, l) => n + (l.diferencias || []).filter((d) => d.corregir).length, 0);
  const totales = lineas.reduce((n, l) => n + (l.diferencias || []).length, 0);
  useEffect(() => {
    if (refTodas.current) refTodas.current.indeterminate = marcadas > 0 && marcadas < totales;
  }, [marcadas, totales]);

  // El PDF que llega desde la bandeja de correos se carga una sola vez: si el usuario
  // luego lo quita o elige otro, no debe reaparecer.
  const archivoInicialUsado = useRef(false);
  useEffect(() => {
    if (open && archivoInicial && !archivoInicialUsado.current) {
      archivoInicialUsado.current = true;
      setFile(archivoInicial);
    }
  }, [open, archivoInicial]);

  if (!open) return null;

  const reset = () => {
    setFile(null);
    setAnalisis(null);
    setLineas([]);
    setError("");
    setAviso("");
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleAnalizar = async () => {
    if (!file) return;
    setCargando(true);
    setError("");
    try {
      const data = new FormData();
      data.append("IdPreLiquidacion", preliquidacionId);
      data.append("Archivo", file);
      const resp = await ApiService.post("/PreliquidacionAviso/AnalizarPdf", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAnalisis(resp.data);
      setLineas(resp.data.lineas || []);
      if (resp.message) setError(resp.message);
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo analizar el PDF.");
    }
    setCargando(false);
  };

  // El usuario resuelve una línea ambigua eligiendo una candidata: si la candidata
  // trae prima existente queda CASADA; si solo trae póliza, se creará la prima.
  const handleElegirCandidata = (fila, polizaIdElegida) => {
    setLineas((prev) =>
      prev.map((l) => {
        if (l.fila !== fila) return l;
        if (!polizaIdElegida) {
          return { ...l, estado: "AMBIGUA", polizaPrimaId: null, polizaId: null, polizaNumero: null };
        }
        const cand = (l.candidatas || []).find((c) => c.polizaId === Number(polizaIdElegida));
        if (!cand) return l;
        return {
          ...l,
          estado: cand.polizaPrimaId ? "CASADA" : "CREAR_PRIMA",
          polizaPrimaId: cand.polizaPrimaId || null,
          polizaId: cand.polizaId,
          polizaNumero: cand.numero,
        };
      })
    );
  };

  // Aceptar o rechazar la corrección de un campo puntual.
  const handleCorregir = (fila, campo, valor) => {
    setLineas((prev) =>
      prev.map((l) =>
        l.fila !== fila
          ? l
          : {
              ...l,
              diferencias: (l.diferencias || []).map((d) =>
                d.campo === campo ? { ...d, corregir: valor } : d
              ),
            }
      )
    );
  };

  // Todas las correcciones del documento de una vez. Es la operación normal: el documento
  // de la compañía es el dato verídico, así que lo habitual es aceptarlas todas y destildar
  // la excepción, no ir marcando una por una.
  const handleCorregirTodas = (valor) => {
    setLineas((prev) =>
      prev.map((l) => ({
        ...l,
        diferencias: (l.diferencias || []).map((d) => ({ ...d, corregir: valor })),
      }))
    );
  };

  const pendientes = lineas.filter((l) => l.estado === "AMBIGUA" || l.estado === "SIN_POLIZA");
  const importables = lineas.filter((l) => l.estado === "CASADA" || l.estado === "CREAR_PRIMA");
  const observadas = lineas.filter((l) => (l.diferencias || []).length > 0);
  const aCorregir = lineas.filter((l) => (l.diferencias || []).some((d) => d.corregir));
  const totalDifs = lineas.reduce((n, l) => n + (l.diferencias || []).length, 0);
  const difsMarcadas = lineas.reduce(
    (n, l) => n + (l.diferencias || []).filter((d) => d.corregir).length,
    0
  );
  const puedeConfirmar =
    analisis && analisis.cuadraTotales && analisis.companiaCoincide &&
    pendientes.length === 0 && importables.length > 0 && !confirmando;

  // Corregir es una acción independiente de confirmar: arregla los importes en la base y
  // no registra ningún aviso. Va aparte porque confirmar exige que no quede ninguna línea
  // sin resolver, y un documento con pólizas todavía no cargadas dejaría las correcciones
  // bloqueadas. Al terminar se vuelve a analizar el mismo archivo, porque la vista previa
  // que quedó en pantalla ya no refleja lo que hay en la base.
  const handleCorregirPrimas = async () => {
    setCorrigiendo(true);
    setError("");
    try {
      const resp = await ApiService.post("/PreliquidacionAviso/CorregirPrimas", {
        preliquidacionComisionId: Number(preliquidacionId),
        totalComisionDocumento: analisis.totalComision,
        lineas,
      });
      setAviso(resp?.message || "Primas corregidas.");
      await handleAnalizar();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudieron corregir las primas.");
    }
    setCorrigiendo(false);
  };

  const handleConfirmar = async () => {
    setConfirmando(true);
    setError("");
    try {
      const resp = await ApiService.post("/PreliquidacionAviso/ConfirmarPdf", {
        preliquidacionComisionId: Number(preliquidacionId),
        totalComisionDocumento: analisis.totalComision,
        lineas,
      });
      onImported?.(resp);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo confirmar la importación.");
    }
    setConfirmando(false);
  };

  const Cuadre = ({ ok, etiqueta }) => (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
      {ok ? <CheckCircleIcon className="w-4 h-4" /> : <ExclamationTriangleIcon className="w-4 h-4" />}
      {etiqueta}
    </span>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-800">
            Importar liquidación PDF
            {analisis?.companiaDetectada && (
              <span className="ml-2 text-sm font-normal text-slate-500">· {analisis.companiaDetectada}</span>
            )}
          </h3>
          <button type="button" onClick={handleClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!analisis && (
            <div className="flex flex-col items-center gap-4 py-10">
              <label className="flex w-full max-w-md cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-slate-500 transition hover:border-blue-400 hover:text-blue-600">
                <ArrowUpTrayIcon className="w-8 h-8" />
                <span className="text-sm font-semibold">
                  {file ? file.name : "Seleccione el PDF de la liquidación"}
                </span>
                <span className="text-xs text-slate-400">
                  El formato se reconoce solo. Hoy: Crecer, Sanitas, RIMAC, Pacífico y
                  La Positiva.
                </span>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
              </label>
              <button
                type="button"
                onClick={handleAnalizar}
                disabled={!file || cargando}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cargando ? (
                  <><ArrowPathIcon className="w-5 h-5 animate-spin" /> Analizando...</>
                ) : (
                  "Analizar documento"
                )}
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          )}

          {analisis && (
            <>
              <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm md:grid-cols-4">
                <div>
                  <p className="text-xs uppercase text-slate-400">Documento</p>
                  <p className="font-semibold text-slate-700">{analisis.numeroLiquidacion}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-400">Compañía</p>
                  <p className="font-semibold text-slate-700">{analisis.companiaDetectada}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-400">Total comisión</p>
                  <p className={`font-semibold ${Number(analisis.totalComision) < 0 ? "text-red-600" : "text-slate-700"}`}>
                    {num(analisis.totalComision)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-400">Total a cobrar (c/IGV)</p>
                  <p className="font-semibold text-slate-700">{num(analisis.totalACobrar)}</p>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Cuadre ok={analisis.cuadraTotales} etiqueta={analisis.cuadraTotales ? "Cuadra con el total del documento" : "NO cuadra con el total"} />
                <Cuadre ok={analisis.cuadraIgv} etiqueta="IGV 18%" />
                <Cuadre ok={analisis.companiaCoincide} etiqueta={analisis.companiaCoincide ? "Compañía correcta" : "Compañía distinta a la preliquidación"} />
                <span className="ml-auto text-xs text-slate-500">
                  {importables.length} por importar · {pendientes.length} por resolver · {lineas.filter((l) => l.estado === "YA_IMPORTADA").length} ya importadas
                </span>
              </div>

              {observadas.length > 0 && (
                <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  <p className="font-semibold">
                    {observadas.length} línea(s) casaron por aviso pero con importes distintos a los del sistema.
                  </p>
                  <p className="mt-0.5 text-xs">
                    El documento de la compañía es el dato verídico, así que vienen todas marcadas.
                    Destilde acá abajo las excepciones y use <strong>Corregir primas</strong>, al pie, para
                    aplicarlas. Es independiente de la importación: arregla los importes aunque todavía
                    queden líneas sin resolver. Cada corrección queda registrada con su valor anterior.
                  </p>
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">Documento</th>
                      <th className="px-3 py-2 text-left">Aviso</th>
                      <th className="px-3 py-2 text-left">Cliente</th>
                      <th className="px-3 py-2 text-right">Prima</th>
                      <th className="px-3 py-2 text-right">%</th>
                      <th className="px-3 py-2 text-right">Comisión</th>
                      <th className="px-3 py-2 text-left">Estado / Póliza</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lineas.map((l) => {
                      const difs = l.diferencias || [];
                      const negativa = Number(l.montoComision) < 0;
                      return (
                        <React.Fragment key={l.fila}>
                          <tr className={l.estado === "YA_IMPORTADA" ? "bg-slate-50 text-slate-400" : difs.length > 0 ? "bg-amber-50/50" : ""}>
                            <td className="px-3 py-2">{l.fila}</td>
                            <td className="px-3 py-2 font-mono text-xs">
                              {l.numeroDocumentoCompania}
                              {l.tipoDocumento && TEXTO_TIPO[l.tipoDocumento] && (
                                <span className={`ml-1 rounded px-1 py-0.5 text-[10px] font-semibold ${negativa ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>
                                  {TEXTO_TIPO[l.tipoDocumento]}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2 font-mono text-xs">
                              {l.numeroAviso}{l.numeroCuota ? `/${l.numeroCuota}` : ""}
                            </td>
                            <td className="px-3 py-2">
                              <p className="max-w-[220px] truncate" title={l.cliente}>{l.cliente}</p>
                              {/* RIMAC no trae el RUC del asegurado: se muestra la póliza del documento,
                                  que es lo que se usa para resolver la prima. */}
                              <p className="text-xs text-slate-400">
                                {l.ruc || (l.polizaDocumento ? `Póliza ${l.polizaDocumento}` : "")}
                              </p>
                            </td>
                            <td className="px-3 py-2 text-right">{num(l.montoDoc)}</td>
                            <td className="px-3 py-2 text-right">{num(l.porcentaje)}</td>
                            <td className={`px-3 py-2 text-right font-semibold ${negativa ? "text-red-600" : ""}`}>
                              {num(l.montoComision)}
                            </td>
                            <td className="px-3 py-2">
                              <span className={`mr-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${ESTILO_ESTADO[l.estado] || ""}`}>
                                {TEXTO_ESTADO[l.estado] || l.estado}
                              </span>
                              {difs.length > 0 && (
                                <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                                  {difs.length} diferencia{difs.length > 1 ? "s" : ""}
                                </span>
                              )}
                              {(l.estado === "AMBIGUA" || (l.candidatas || []).length > 0) && l.estado !== "YA_IMPORTADA" ? (
                                <select
                                  className="form-select mt-1 w-full text-xs"
                                  value={l.polizaId || ""}
                                  onChange={(e) => handleElegirCandidata(l.fila, e.target.value)}
                                >
                                  <option value="">Seleccione la póliza…</option>
                                  {(l.candidatas || []).map((c) => (
                                    <option key={c.polizaId} value={c.polizaId}>
                                      {c.numero}{c.producto ? ` · ${c.producto}` : ""}{c.polizaPrimaId ? " (prima existente)" : ""}
                                    </option>
                                  ))}
                                </select>
                              ) : l.estado === "SIN_POLIZA" ? (
                                <p className="mt-1 text-xs text-red-600">
                                  {l.ruc
                                    ? "Cliente/póliza no registrada en el sistema. Regístrela y vuelva a analizar."
                                    : `La póliza ${l.polizaDocumento || ""} no está registrada. Regístrela y vuelva a analizar.`}
                                </p>
                              ) : (
                                l.polizaNumero && <span className="text-xs text-slate-500">{l.polizaNumero}</span>
                              )}
                            </td>
                          </tr>

                          {/* Las diferencias van en una sola fila de fichas en lugar de una
                              tabla anidada: con decenas de líneas observadas, revisar cada
                              una en su propio bloque es impracticable. Todas quedan a la
                              vista y se destilda solo la excepción. */}
                          {difs.length > 0 && (
                            <tr className="bg-amber-50/50">
                              <td />
                              <td colSpan={7} className="px-3 pb-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {difs.map((d) => (
                                    <label
                                      key={d.campo}
                                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1 text-xs transition ${
                                        d.corregir
                                          ? "border-emerald-300 bg-emerald-50"
                                          : "border-slate-200 bg-white"
                                      }`}
                                      title={d.corregir ? "Se actualizará con el valor del documento" : "Se mantiene el valor del sistema"}
                                    >
                                      <input
                                        type="checkbox"
                                        className="form-checkbox h-3.5 w-3.5"
                                        checked={!!d.corregir}
                                        onChange={(e) => handleCorregir(l.fila, d.campo, e.target.checked)}
                                      />
                                      <span className="font-medium text-slate-600">{d.etiqueta}</span>
                                      <span className={`font-mono ${d.corregir ? "text-slate-400 line-through" : "text-slate-700"}`}>
                                        {d.valorSistema === null || d.valorSistema === undefined ? "—" : num(d.valorSistema)}
                                      </span>
                                      <span className="text-slate-300">→</span>
                                      <span className={`font-mono font-semibold ${d.corregir ? "text-emerald-700" : "text-slate-400"}`}>
                                        {num(d.valorDocumento)}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {aviso && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  <CheckCircleIcon className="w-5 h-5 shrink-0" />
                  <span>{aviso} El documento se volvió a analizar con los datos ya corregidos.</span>
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </>
          )}
        </div>

        {analisis && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={reset}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Analizar otro archivo
            </button>
            <div className="flex items-center gap-3">
              {!puedeConfirmar && pendientes.length > 0 && (
                <span className="text-sm text-amber-600">
                  Resuelva las {pendientes.length} línea(s) pendientes para confirmar.
                </span>
              )}

              {/* El interruptor de las correcciones va acá y no arriba: al confirmar se
                  registran los avisos y, en el mismo acto, se corrigen las primas. Es la
                  última decisión antes de escribir, así que corresponde verla al lado del
                  botón que la ejecuta. */}
              {totalDifs > 0 && (
                <>
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                      difsMarcadas > 0
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-slate-300 bg-white text-slate-500"
                    }`}
                  >
                    <input
                      ref={refTodas}
                      type="checkbox"
                      className="form-checkbox h-4 w-4"
                      checked={difsMarcadas === totalDifs}
                      onChange={() => handleCorregirTodas(difsMarcadas < totalDifs)}
                    />
                    <span className="font-medium">
                      {difsMarcadas === 0
                        ? `Ninguna de las ${totalDifs} diferencias`
                        : difsMarcadas === totalDifs
                        ? `Las ${totalDifs} diferencias`
                        : `${difsMarcadas} de ${totalDifs} diferencias`}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleCorregirPrimas}
                    disabled={difsMarcadas === 0 || corrigiendo || confirmando}
                    className="flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {corrigiendo ? (
                      <><ArrowPathIcon className="w-5 h-5 animate-spin" /> Corrigiendo...</>
                    ) : (
                      `Corregir primas (${difsMarcadas})`
                    )}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleConfirmar}
                disabled={!puedeConfirmar}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2 font-semibold text-white shadow transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {confirmando ? (
                  <><ArrowPathIcon className="w-5 h-5 animate-spin" /> Registrando...</>
                ) : (
                  `Confirmar importación (${importables.length})`
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
