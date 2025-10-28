import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function DeleteAlcoholemiaModal({
  open,
  alcoholemia,
  loading = false,
  onCancel,
  onConfirm,
}) {
  if (!open || !alcoholemia) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onCancel}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Eliminar alcoholemia</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          ¿Estás seguro de que deseas eliminar la alcoholemia
          <span className="font-semibold"> "{alcoholemia.nombre}"</span>? Esta
          acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
