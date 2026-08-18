import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import { ArrowPathIcon, XMarkIcon } from "@heroicons/react/24/outline";

/**
 * Factura del broker asociada a una preliquidación.
 *
 * - Sin factura: formulario de emisión. Subtotal precargado con el importe de la
 *   preliquidación; IGV (18%) y total se calculan solos pero son editables; la
 *   detracción (12%) se redondea a entero, como en los comprobantes SUNAT reales.
 *   Al guardar se crea y asocia en una sola operación.
 * - Con factura: detalle de la factura y opción de desasociar.
 */
export default function FacturaModal({ open, onClose, preliquidacion, onSaved }) {
  const [factura, setFactura] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const hoy = new Date().toISOString().slice(0, 10);
  const importeBase = Number(preliquidacion?.importe || 0);

  const [form, setForm] = useState({
    numeroFactura: "",
    fechaEmision: hoy,
    subTotal: "",
    igv: "",
    importeTotal: "",
    porcentajeDetraccion: "12",
    montoDetraccion: "",
    formaPago: "Contado",
    observacion: "",
  });

  useEffect(() => {
    if (!open) return;
    setError("");

    if (preliquidacion?.facturaId) {
      setCargando(true);
      ApiService.get(`/Factura/Obtener/${preliquidacion.facturaId}`)
        .then((r) => setFactura(r.data))
        .catch(() => setError("No se pudo cargar la factura."))
        .finally(() => setCargando(false));
    } else {
      setFactura(null);
      const sub = importeBase.toFixed(2);
      const igv = (importeBase * 0.18).toFixed(2);
      const total = (importeBase * 1.18).toFixed(2);
      setForm((f) => ({
        ...f,
        numeroFactura: "",
        fechaEmision: hoy,
        subTotal: sub,
        igv,
        importeTotal: total,
        porcentajeDetraccion: "12",
        montoDetraccion: String(Math.round(Number(total) * 0.12)),
        observacion: `PRELIQUIDACION DE COMISIONES NRO. ${preliquidacion?.codigo || ""}`.trim(),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, preliquidacion?.facturaId]);

  if (!open) return null;

  // Al tocar subtotal se recalculan IGV, total y detracción; los demás se respetan.
  const handleSubTotal = (valor) => {
    const sub = Number(valor) || 0;
    const igv = (sub * 0.18).toFixed(2);
    const total = (sub * 1.18).toFixed(2);
    setForm((f) => ({
      ...f,
      subTotal: valor,
      igv,
      importeTotal: total,
      montoDetraccion: String(Math.round(Number(total) * (Number(f.porcentajeDetraccion) || 0) / 100)),
    }));
  };

  const handleCampo = (campo, valor) => {
    setForm((f) => {
      const next = { ...f, [campo]: valor };
      if (campo === "igv" || campo === "subTotal") {
        next.importeTotal = ((Number(next.subTotal) || 0) + (Number(next.igv) || 0)).toFixed(2);
      }
      if (campo === "porcentajeDetraccion" || campo === "igv") {
        next.montoDetraccion = String(Math.round(Number(next.importeTotal) * (Number(next.porcentajeDetraccion) || 0) / 100));
      }
      return next;
    });
  };

  const handleGuardar = async () => {
    if (!form.numeroFactura.trim()) {
      setError("Ingrese el número de factura (ej. E001-5485).");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      await ApiService.post("/Factura/Crear", {
        numeroFactura: form.numeroFactura.trim(),
        fechaEmision: form.fechaEmision,
        companiaId: preliquidacion.companiaId,
        monedaId: preliquidacion.monedaId,
        subTotal: Number(form.subTotal),
        igv: Number(form.igv),
        importeTotal: Number(form.importeTotal),
        porcentajeDetraccion: Number(form.porcentajeDetraccion) || null,
        montoDetraccion: Number(form.montoDetraccion) || null,
        formaPago: form.formaPago,
        observacion: form.observacion || null,
        preliquidacionComisionId: preliquidacion.id,
      });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo crear la factura.");
    }
    setGuardando(false);
  };

  const handleDesasociar = async () => {
    setGuardando(true);
    setError("");
    try {
      await ApiService.post("/Factura/Asociar", {
        preliquidacionComisionId: preliquidacion.id,
        facturaId: null,
      });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo desasociar la factura.");
    }
    setGuardando(false);
  };

  const Dato = ({ label, valor }) => (
    <div>
      <p className="text-xs uppercase text-slate-400">{label}</p>
      <p className="font-semibold text-slate-700">{valor ?? "—"}</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              {preliquidacion?.facturaId ? "Factura asociada" : "Emitir factura"}
            </h3>
            <p className="text-sm text-slate-500">
              Preliquidación {preliquidacion?.codigo} · {preliquidacion?.companiaNombre}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          {cargando ? (
            <p className="py-8 text-center text-slate-400">Cargando...</p>
          ) : factura ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <Dato label="Número" valor={factura.numeroFactura} />
              <Dato label="Fecha emisión" valor={factura.fechaEmision ? new Date(factura.fechaEmision).toLocaleDateString("es-PE") : null} />
              <Dato label="Moneda" valor={factura.moneda} />
              <Dato label="Subtotal" valor={Number(factura.subTotal ?? 0).toFixed(2)} />
              <Dato label="IGV" valor={Number(factura.igv ?? 0).toFixed(2)} />
              <Dato label="Importe total" valor={Number(factura.importeTotal ?? 0).toFixed(2)} />
              <Dato label="Detracción" valor={factura.porcentajeDetraccion ? `${Number(factura.porcentajeDetraccion).toFixed(0)}% · ${Number(factura.montoDetraccion ?? 0).toFixed(0)}` : null} />
              <Dato label="Forma de pago" valor={factura.formaPago} />
              <div className="col-span-2 md:col-span-3">
                <Dato label="Observación" valor={factura.observacion} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-600">
                  Número de factura <span className="text-red-500">*</span>
                </label>
                <input type="text" className="form-input mt-1 w-full" placeholder="E001-5485"
                  value={form.numeroFactura} onChange={(e) => handleCampo("numeroFactura", e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Fecha de emisión</label>
                <input type="date" className="form-input mt-1 w-full"
                  value={form.fechaEmision} onChange={(e) => handleCampo("fechaEmision", e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Subtotal ({preliquidacion?.moneda})</label>
                <input type="number" step="0.01" className="form-input mt-1 w-full"
                  value={form.subTotal} onChange={(e) => handleSubTotal(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">IGV (18%)</label>
                <input type="number" step="0.01" className="form-input mt-1 w-full"
                  value={form.igv} onChange={(e) => handleCampo("igv", e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Importe total</label>
                <input type="number" step="0.01" className="form-input mt-1 w-full bg-slate-50" readOnly value={form.importeTotal} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">Detracción %</label>
                  <input type="number" step="0.01" className="form-input mt-1 w-full"
                    value={form.porcentajeDetraccion} onChange={(e) => handleCampo("porcentajeDetraccion", e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">Monto detracción</label>
                  <input type="number" step="1" className="form-input mt-1 w-full"
                    value={form.montoDetraccion} onChange={(e) => handleCampo("montoDetraccion", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Forma de pago</label>
                <select className="form-select mt-1 w-full" value={form.formaPago}
                  onChange={(e) => handleCampo("formaPago", e.target.value)}>
                  <option value="Contado">Contado</option>
                  <option value="Crédito">Crédito</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-600">Observación</label>
                <input type="text" className="form-input mt-1 w-full"
                  value={form.observacion} onChange={(e) => handleCampo("observacion", e.target.value)} />
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button type="button" onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
            Cerrar
          </button>
          {factura ? (
            <button type="button" onClick={handleDesasociar} disabled={guardando}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-red-700 disabled:opacity-50">
              {guardando ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : null}
              Desasociar factura
            </button>
          ) : (
            <button type="button" onClick={handleGuardar} disabled={guardando}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50">
              {guardando ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : null}
              Crear y asociar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
