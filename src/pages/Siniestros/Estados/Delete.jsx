import React from "react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function DeleteEstadoSiniestroModal({
  open,
  estado,
  loading,
  onCancel,
  onConfirm,
}) {
  if (!open || !estado) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md">
        <div className="flex items-center gap-3 text-red-600 mb-4">
          <ExclamationTriangleIcon className="w-8 h-8" />
          <h2 className="text-xl font-bold">Eliminar estado</h2>
        </div>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          ¿Estás seguro de que deseas eliminar el estado "{estado.nombre}"? Esta
          acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onCancel}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
