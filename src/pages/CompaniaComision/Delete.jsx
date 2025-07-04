import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function ConfirmDeleteModal({
  open,
  title = "¿Eliminar registro?",
  message = "¿Estás seguro que deseas eliminar este registro? Esta acción no se puede deshacer.",
  onCancel,
  onConfirm,
  loading = false,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative">
        <button className="absolute top-3 right-3" onClick={onCancel}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <p className="mb-6 text-gray-700">{message}</p>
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
            disabled={loading}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
