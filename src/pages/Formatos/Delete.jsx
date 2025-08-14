import React, { useState } from "react";
import ApiService from "../../services/api";

export default function DeleteFormatoModal({ open, onClose, formato, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!formato) return;
    setLoading(true);
    try {
      await ApiService.delete(`/FormatoAdjunto/Eliminar/${formato.idFormato}`);
      onDeleted();
    } catch (err) {
      alert("Error al eliminar");
    }
    setLoading(false);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-4">¿Eliminar formato?</h2>
        <p className="mb-6">Esta acción no se puede deshacer.</p>
        <div className="flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}

