import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ApiService from "../../../services/api";
import Swal from "sweetalert2";

export default function TransporteEmbarques({ polizaId, plantillaUrl }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({ rutas: "", flota: "", valores: "" });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();
  const loadData = async () => {
    try {
      const response = await ApiService.get(
        "/TransporteEmbarques/Obtener",
        { polizaId, page, pageSize }
      );
      setRows(response.data || []);
      setTotal(response.total || 0);
    } catch {
      setRows([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    loadData();
  }, [polizaId, page, pageSize]);

  const openNew = () => {
    setEditingIndex(null);
    setForm({ rutas: "", flota: "", valores: "" });
    setModalOpen(true);
  };

  const openEdit = (index) => {
    setEditingIndex(index);
    setForm(rows[index]);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "¿Eliminar registro?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (res.isConfirmed) {
      await ApiService.delete(`/TransporteEmbarques/Eliminar/${id}`);
      await loadData();
      Swal.fire("Eliminado", "Registro eliminado correctamente.", "success");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = {
      rutas: "Rutas",
      flota: "Flota",
      valores: "Valores por embarque",
    };
    const missing = Object.entries(required)
      .filter(([k]) => !form[k])
      .map(([, v]) => v);
    if (missing.length) {
      Swal.fire(
        "Campos obligatorios",
        `Faltan: ${missing.join(", ")}`,
        "warning"
      );
      return;
    }
    const payload = {
      IdPoliza: polizaId,
      Rutas: form.rutas,
      Flota: form.flota,
      Valores: form.valores,
    };
    try {
      if (editingIndex !== null) {
        await ApiService.put(
          `/TransporteEmbarques/Editar/${form.id}`,
          payload
        );
        Swal.fire(
          "Actualizado",
          "Registro actualizado correctamente.",
          "success"
        );
      } else {
        await ApiService.post("/TransporteEmbarques/Crear", payload);
        Swal.fire("Registrado", "Registro creado correctamente.", "success");
      }
      setModalOpen(false);
      setEditingIndex(null);
      await loadData();
    } catch {
      Swal.fire("Error", "No se pudo guardar el registro.", "error");
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("polizaId", polizaId);
    try {
      await ApiService.post("/TransporteEmbarques/Importar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      Swal.fire("Importado", "Archivo importado correctamente.", "success");
      loadData();
    } catch {
      Swal.fire("Error", "No se pudo importar el archivo.", "error");
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Transporte Embarques</h1>
        <div className="flex items-center gap-4">
          <button className="text-sm text-blue-600 hover:underline" onClick={openNew}>
            Nuevo
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() =>
              navigate(`/documentos/TRANSPORTE_EMBARQUES/${polizaId}`)
            }
          >
            Documentos
          </button>
        </div>
      </div>
      <div className="mb-4 flex items-center gap-4">
        <input
          type="file"
          accept=".xls,.xlsx"
          onChange={handleFileUpload}
        />
        {plantillaUrl && (
          <a
            href={plantillaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
          >
            Descargar plantilla
          </a>
        )}

      </div>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Rutas
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Flota
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Valores por embarque
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-2" colSpan={4}>
                  Sin registros
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="px-4 py-2 text-sm">{row.rutas}</td>
                  <td className="px-4 py-2 text-sm">{row.flota}</td>
                  <td className="px-4 py-2 text-sm">{row.valores}</td>
                  <td className="px-4 py-2 text-sm space-x-2">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => openEdit(idx)}
                    >
                      Editar
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDelete(row.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end gap-2">
        <button
          className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Anterior
        </button>
        <span className="text-sm self-center">
          Página {page} de {totalPages}
        </span>
        <button
          className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
        >
          Siguiente
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto p-8 relative">
            <button
              className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-6 text-slate-800">
              {editingIndex !== null ? "Editar" : "Crear"} registro
            </h2>
            <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Rutas
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.rutas}
                  onChange={(e) => setForm((f) => ({ ...f, rutas: e.target.value }))}
                  placeholder="Rutas"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Flota
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.flota}
                  onChange={(e) => setForm((f) => ({ ...f, flota: e.target.value }))}
                  placeholder="Flota"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Valores por embarque
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.valores}
                  onChange={(e) => setForm((f) => ({ ...f, valores: e.target.value }))}
                  placeholder="Valores por embarque"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
                  onClick={() => setModalOpen(false)}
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
      )}
    </div>
  );
}
