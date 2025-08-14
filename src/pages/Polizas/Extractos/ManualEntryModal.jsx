import React, { useEffect, useState } from "react";

export default function ManualEntryModal({ open, columns, onClose, onSave }) {
  const [form, setForm] = useState({});

  useEffect(() => {
    if (open) {
      const initial = columns.reduce((acc, col) => ({ ...acc, [col]: "" }), {});
      setForm(initial);
    }
  }, [open, columns]);

  const handleChange = (col, value) => {
    setForm((f) => ({ ...f, [col]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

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
        <h2 className="text-xl font-bold mb-6 text-slate-800">Registro manual</h2>
        <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
          {columns.map((c) => (
            <div key={c}>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {c}
              </label>
              <input
                type="text"
                className="form-input w-full"
                value={form[c]}
                onChange={(e) => handleChange(c, e.target.value)}
                required
              />
            </div>
          ))}
          <div className="flex justify-end gap-3 mt-8">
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
