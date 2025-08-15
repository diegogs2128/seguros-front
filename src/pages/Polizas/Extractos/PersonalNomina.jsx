import React, { useState } from "react";

import { useNavigate } from "react-router-dom";

export default function PersonalNomina({ polizaId, plantillaUrl }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({
    dni: "",
    nombre: "",
    apellidoPaterno: "",
    apellidoMaterno: "",
    sueldo: "",
    fechaNacimiento: "",
  });
  const rowsPerPage = 5;
  const [page, setPage] = useState(1);
  const navigate = useNavigate();


  const openNew = () => {
    setEditingIndex(null);
    setForm({
      dni: "",
      nombre: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      sueldo: "",
      fechaNacimiento: "",
    });
    setModalOpen(true);
  };

  const openEdit = (index) => {
    setEditingIndex(index);
    setForm(rows[index]);
    setModalOpen(true);
  };

  const handleDelete = (index) => {
    setRows((r) => r.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingIndex !== null) {
      setRows((r) => r.map((row, i) => (i === editingIndex ? form : row)));
    } else {
      setRows((r) => [...r, form]);
    }
    setModalOpen(false);
  };

  const paginated = rows.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Personal Nómina</h1>
        <div className="flex items-center gap-4">
          <button className="text-sm text-blue-600 hover:underline" onClick={openNew}>
            Nuevo
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() => navigate(`/documentos/PERSONAL_NOMINA/${polizaId}`)}
          >
            Documentos
          </button>
        </div>
      </div>
      <div className="mb-4 flex items-center gap-4">
        <input type="file" accept=".xls,.xlsx" />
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
                DNI
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Apellido Paterno
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Apellido Materno
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Sueldo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Fecha de Nacimiento
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td className="px-4 py-2" colSpan={7}>
                  Sin registros
                </td>
              </tr>
            ) : (
              paginated.map((row, idx) => {
                const realIndex = (page - 1) * rowsPerPage + idx;
                return (
                  <tr key={realIndex}>
                    <td className="px-4 py-2 text-sm">{row.dni}</td>
                    <td className="px-4 py-2 text-sm">{row.nombre}</td>
                    <td className="px-4 py-2 text-sm">{row.apellidoPaterno}</td>
                    <td className="px-4 py-2 text-sm">{row.apellidoMaterno}</td>
                    <td className="px-4 py-2 text-sm">{row.sueldo}</td>
                    <td className="px-4 py-2 text-sm">{row.fechaNacimiento}</td>
                    <td className="px-4 py-2 text-sm space-x-2">
                      <button
                        className="text-blue-600 hover:underline"
                        onClick={() => openEdit(realIndex)}
                      >
                        Editar
                      </button>
                      <button
                        className="text-red-600 hover:underline"
                        onClick={() => handleDelete(realIndex)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })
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
                  DNI
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.dni}
                  onChange={(e) => setForm((f) => ({ ...f, dni: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Apellido Paterno
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.apellidoPaterno}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, apellidoPaterno: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Apellido Materno
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.apellidoMaterno}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, apellidoMaterno: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Sueldo
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.sueldo}
                  onChange={(e) => setForm((f) => ({ ...f, sueldo: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Fecha de Nacimiento
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.fechaNacimiento}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fechaNacimiento: e.target.value }))
                  }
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
