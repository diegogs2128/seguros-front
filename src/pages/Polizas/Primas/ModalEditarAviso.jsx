import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";

export default function ModalEditarAviso({ open, aviso, onClose, onSave }) {
  const [form, setForm] = useState({ ...aviso });
  const [monedas, setMonedas] = useState([]);
  const [formaPago, setFormaPago] = useState([]);

  useEffect(() => {
    if (open && aviso) {
      setForm({ ...aviso });
      cargarDataInicial();
    }
  }, [open, aviso]);

  const cargarDataInicial = async () => {
    try {
      const [resMonedas, resFormaPago] = await Promise.all([
        ApiService.get("/Moneda/Obtener"),
        ApiService.get("/FormaPago/Obtener"),
      ]);
      setMonedas(resMonedas.data);
      setFormaPago(resFormaPago.data);
    } catch {
      setFormaPago([]);
      setMonedas([]);
    }
  };

  useEffect(() => {
    if (form.primaNeta && !isNaN(Number(form.primaNeta))) {
      const primaNeta = Number(form.primaNeta);
      const primaComercial = primaNeta * 1.03;
      const primaTotal = primaNeta * 1.2154;
      setForm((f) => ({
        ...f,
        primaComercial: primaComercial.toFixed(2),
        primaTotal: primaTotal.toFixed(2),
      }));
    } else {
      setForm((f) => ({ ...f, primaComercial: "", primaTotal: "" }));
    }
  }, [form.primaNeta]);
  const actualizarAviso = async (form) => {
    try {
      const data = {
        Id: form.id ?? form.Id ?? 0,
        IdPoliza: form.idPoliza ?? 0,
        AvisoCobranza: form.avisoCobranza ?? "",
        IdTipo: Number(form.idTipo ?? 0),
        IdMoneda: Number(form.idMoneda ?? 0),
        NumeroDocumento: form.numeroDocumento ?? "",
        NumeroCuotas: Number(form.numeroCuotas ?? 1),
        PrimaNeta: Number(form.primaNeta ?? 0),
        PrimaComercial: Number(form.primaComercial ?? 0),
        PrimaTotal: Number(form.primaTotal ?? 0),
        InicioVigencia: form.inicioVigencia ?? "",
        FinVigencia: form.finVigencia ?? "",
        FechaEmision: form.fechaEmision ?? "",
        SumaAsegurada: Number(form.sumaAsegurada ?? 0),
        IdFormaPago: Number(form.idFormaPago ?? null),
        NumeroConvenio: form.numeroConvenio ?? "",
        Motivo: form.motivo ?? "",
        FechaRegistro: form.fechaRegistro ?? null,
        PorcentajeComision: Number(form.porcentajeComision ?? 0),
        Comision: Number(form.comision ?? 0),
        FechaSolicitud: form.fechaSolicitud ?? null,
        FechaEntrega: form.fechaEntrega ?? null,
        FechaVencimiento: form.fechaVencimiento ?? null,
        Tasa: Number(form.tasa ?? 0),
        TotalTrabajadores: Number(form.totalTrabajadores ?? 0),
      };

      await ApiService.put("/PolizaPrima/Editar", data);
      return true;
    } catch (err) {
      alert("No se pudo actualizar el aviso.");
      return false;
    }
  };
  const handlePorcentajeComision = (e) => {
    const porcentajeComision = e.target.value;
    const primaNeta = parseFloat(form.primaNeta || 0);
    const comision = (
      (primaNeta * parseFloat(porcentajeComision || 0)) /
      100
    ).toFixed(2);
    setForm((f) => ({
      ...f,
      porcentajeComision,
      comision: isNaN(comision) ? "" : comision,
    }));
  };

  const handleComision = (e) => {
    const comision = e.target.value;
    const primaNeta = parseFloat(form.primaNeta || 0);
    const porcentajeComision =
      primaNeta !== 0
        ? ((parseFloat(comision || 0) * 100) / primaNeta).toFixed(2)
        : "";
    setForm((f) => ({
      ...f,
      comision,
      porcentajeComision: isNaN(porcentajeComision) ? "" : porcentajeComision,
    }));
  };

  const handlePrimaNeta = (e) => {
    const primaNeta = e.target.value;
    const porcentajeComision = parseFloat(form.porcentajeComision || 0);
    const comision = (
      (parseFloat(primaNeta || 0) * porcentajeComision) /
      100
    ).toFixed(2);
    setForm((f) => ({
      ...f,
      primaNeta,
      comision: isNaN(comision) ? "" : comision,
    }));
  };
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-auto p-8 relative">
        <button
          className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}>
          ×
        </button>
        <h2 className="text-2xl font-bold mb-6 text-slate-800">
          Editar Aviso de Cobranza
        </h2>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await actualizarAviso(form);
            if (ok) {
              onSave();
              onClose();
            }
          }}>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Aviso Cobro
            </label>
            <input
              className="form-input w-full"
              value={form.avisoCobranza || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, avisoCobranza: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              % Comisión
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.porcentajeComision || ""}
              onChange={handlePorcentajeComision}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Num. Documento
            </label>
            <input
              className="form-input w-full"
              value={form.numeroDocumento || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, numeroDocumento: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Certificado
            </label>
            <input
              className="form-input w-full"
              value={form.certificado || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, certificado: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Moneda
            </label>
            <select
              className="form-select w-full"
              value={form.idMoneda || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, idMoneda: e.target.value }))
              }>
              {monedas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Neta
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.primaNeta || ""}
              onChange={handlePrimaNeta}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Comercial
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.primaComercial || ""}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  primaComercial: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Total
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.primaTotal || ""}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  primaTotal: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Comisión
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.comision || ""}
              onChange={handleComision}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Forma Pago
            </label>
            <select
              className="form-select w-full"
              value={form.idFormaPago || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, idFormaPago: e.target.value }))
              }>
              {formaPago.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              N° de Convenio
            </label>
            <input
              className="form-input w-full"
              value={form.numeroConvenio || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, numeroConvenio: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Motivo
            </label>
            <input
              className="form-input w-full"
              value={form.motivo || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, motivo: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Vigencia Desde
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.inicioVigencia?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, inicioVigencia: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Vigencia Hasta
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.finVigencia?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, finVigencia: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Solicitada
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaSolicitud?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaSolicitud: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Emitida
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaEmision?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaEmision: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Entregada
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaEntrega?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaEntrega: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Vencimiento
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaVencimiento?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaVencimiento: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Tasa %
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              value={form.tasa || ""}
              onChange={(e) => setForm((f) => ({ ...f, tasa: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Total trabajadores
            </label>
            <input
              type="number"
              className="form-input w-full"
              value={form.totalTrabajadores || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, totalTrabajadores: e.target.value }))
              }
            />
          </div>
          <div className="col-span-2 flex justify-end gap-3 mt-8">
            <button
              type="button"
              className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
              onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
