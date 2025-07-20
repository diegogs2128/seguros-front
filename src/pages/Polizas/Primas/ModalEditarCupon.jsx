import React, { useState, useEffect } from "react";

export default function ModalEditarCupon({ open, cupon, onClose, onSave }) {
  const [form, setForm] = useState({ ...cupon });

  useEffect(() => {
    if (cupon && open) setForm({ ...cupon });
  }, [cupon, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-auto p-8 relative">
        <button
          className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-6 text-slate-800">Editar Cupón</h2>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Nro. Cupón
            </label>
            <input
              className="form-input w-full"
              value={form.numeroCupon || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, numeroCupon: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Importe
            </label>
            <input
              type="number"
              className="form-input w-full"
              value={form.importe || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, importe: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Fecha Emisión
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
              Fecha Vencimiento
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
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Observación
            </label>
            <input
              className="form-input w-full"
              value={form.observacion || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, observacion: e.target.value }))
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
