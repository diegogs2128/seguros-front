import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";

export default function ModalEditarAviso({ open, aviso, onClose, onSave }) {
  const [form, setForm] = useState({ ...aviso });
  const [monedas, setMonedas] = useState([]);
  const [formaPago, setFormaPago] = useState([]);

  useEffect(() => {
    if (open && aviso) {
      debugger;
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
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-auto p-8 relative">
        <button
          className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-2xl font-bold mb-6 text-slate-800">
          Editar Aviso de Cobranza
        </h2>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Solicitud
            </label>
            <input
              className="form-input w-full"
              value={form.solicitud || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, solicitud: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Aviso Cobro
            </label>
            <input
              className="form-input w-full"
              value={form.avisoCobranza || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, avisoCobro: e.target.value }))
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
              onChange={(e) =>
                setForm((f) => ({ ...f, porcentajeComision: e.target.value }))
              }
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
              value={form.moneda || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, moneda: e.target.value }))
              }
            >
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
              onChange={(e) =>
                setForm((f) => ({ ...f, primaNeta: e.target.value }))
              }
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
                setForm((f) => ({ ...f, primaComercial: e.target.value }))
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
                setForm((f) => ({ ...f, primaTotal: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Financiamiento
            </label>
            <input
              className="form-input w-full"
              value={form.financiamiento || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, financiamiento: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Forma Pago
            </label>
            <select
              className="form-select w-full"
              value={form.formaPago || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, formaPago: e.target.value }))
              }
            >
              {formaPago.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.nombre}
                </option>
              ))}
            </select>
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
              value={form.solicitada?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, solicitada: e.target.value }))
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
              value={form.emitida?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, emitida: e.target.value }))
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
              value={form.entregada?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, entregada: e.target.value }))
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
              value={form.vencimiento?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, vencimiento: e.target.value }))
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
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
