import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function DeleteClienteModal({
  open,
  cliente,
  onCancel,
  onConfirm,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-sm relative">
        <button className="absolute top-3 right-3" onClick={onCancel}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-lg font-bold mb-2 text-red-600">
          ¿Eliminar Cliente?
        </h2>
        <div className="mb-4">
          {cliente ? (
            <>
              <p>
                ¿Seguro que deseas eliminar el cliente{" "}
                <span className="font-semibold">{cliente.razonSocial}</span>?
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Esta acción no se puede deshacer.
              </p>
            </>
          ) : null}
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
