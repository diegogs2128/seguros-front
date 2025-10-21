import React from "react";

export default function DeleteSiniestroModal({
  open,
  siniestro,
  onCancel,
  onConfirm,
}) {
  if (!open) return null;

  const id =
    siniestro?.siniestroId ??
    siniestro?.SiniestroId ??
    siniestro?.id ??
    siniestro?.Id;
  const numero =
    siniestro?.numeroCompania ??
    siniestro?.numeroBroker ??
    siniestro?.numeroSiniestro ??
    siniestro?.codigo ??
    siniestro?.Codigo ??
    id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-sm">
        <h2 className="text-xl font-bold mb-3 text-slate-800 dark:text-gray-100">
          Eliminar siniestro
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          ¿Confirma que desea eliminar el siniestro
          <span className="font-semibold"> {numero}</span>? Esta acción no se
          puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            onClick={onConfirm}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
