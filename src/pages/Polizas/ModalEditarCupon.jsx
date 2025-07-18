import React, { useEffect, useState } from "react";

export default function ModalEditarCupon({ open, cupon, onClose, onSave }) {
  const [form, setForm] = useState({
    nroCupon: "",
    importe: "",
    fechaEmision: "",
    vencimiento: "",
    observacion: "",
  });

  useEffect(() => {
    if (open && cupon) {
      setForm({
        nroCupon: cupon.nroCupon,
        importe: cupon.importe,
        fechaEmision: cupon.fechaEmision,
        vencimiento: cupon.vencimiento,
        observacion: cupon.observacion ?? "",
      });
    }
  }, [open, cupon]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (!open) return null;

  return (
    <div className="fixed z-40 inset-0 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-40"></div>
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md shadow-lg z-10">
        <button
          onClick={onClose}
          className="absolute right-2 top-2 text-2xl text-gray-400 hover:text-gray-600"
        >
          &times;
        </button>
        <div className="flex items-center gap-2 mb-3">
          <span role="img" aria-label="edit">
            ✏️
          </span>
          <h3 className="text-xl font-semibold">Modificar Cupon</h3>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">
                Nro. de Cupon
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form.nroCupon}
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Importe</label>
              <input
                type="number"
                name="importe"
                className="form-input w-full"
                value={form.importe}
                onChange={handleChange}
                min={0}
                step="0.01"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Vencimiento
              </label>
              <input
                type="date"
                name="vencimiento"
                className="form-input w-full"
                value={form.vencimiento}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha Emision
              </label>
              <input
                type="date"
                name="fechaEmision"
                className="form-input w-full"
                value={form.fechaEmision}
                onChange={handleChange}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Observacion
            </label>
            <input
              type="text"
              name="observacion"
              className="form-input w-full"
              value={form.observacion}
              onChange={handleChange}
              placeholder="Observaciones del cupón"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-100 border hover:bg-gray-200"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave(form)}
            className="px-4 py-2 rounded bg-cyan-600 text-white font-semibold hover:bg-cyan-700"
          >
            Modificar
          </button>
        </div>
      </div>
    </div>
  );
}
