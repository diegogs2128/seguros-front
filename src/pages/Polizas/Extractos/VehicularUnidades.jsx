import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ApiService from "../../../services/api";

export default function VehicularUnidades({ polizaId, plantillaUrl }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({
    placa: "",
    marca: "",
    modelo: "",
    serie: "",
    motor: "",
    ano: "",
    uso: "",
    valor: "",
    endosatario: "",
    documento: "",
  });
  const rowsPerPage = 5;
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const openNew = () => {
    setEditingIndex(null);
    setForm({
      placa: "",
      marca: "",
      modelo: "",
      serie: "",
      motor: "",
      ano: "",
      uso: "",
      valor: "",
      endosatario: "",
      documento: "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    debugger;
    if (editingIndex !== null) {
      setRows((r) => r.map((row, i) => (i === editingIndex ? form : row)));
    } else {
      await ApiService.post("/ExtractoVehiculoItem/Crear", {
        IdPoliza: polizaId,
        Placa: form.placa,
        Marca: form.marca,
        Modelo: form.modelo,
        NumeroSerie: form.serie,
        NumeroMotor: form.motor,
        Anio: form.ano,
        Uso: form.uso,
        Valor: form.valor,
        Endosatario: form.endosatario,
        DocumentoAsegurado: form.documento,
      });
    }
    setModalOpen(false);
  };

  const paginated = rows.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Vehicular Unidades</h1>
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={openNew}>
            Nuevo
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() =>
              navigate(`/documentos/VEHICULAR_UNIDADES/${polizaId}`)
            }>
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
            className="text-sm text-blue-600 hover:underline">
            Descargar plantilla
          </a>
        )}
      </div>
      <div className="overflow-x-auto mb-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Placa
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Marca
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Modelo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N° Serie
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N° Motor
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Año
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Uso
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Valor
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Endosatario
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N° de documento Asegurado
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td className="px-4 py-2" colSpan={11}>
                  Sin registros
                </td>
              </tr>
            ) : (
              paginated.map((row, idx) => {
                const realIndex = (page - 1) * rowsPerPage + idx;
                return (
                  <tr key={realIndex}>
                    <td className="px-4 py-2 text-sm">{row.placa}</td>
                    <td className="px-4 py-2 text-sm">{row.marca}</td>
                    <td className="px-4 py-2 text-sm">{row.modelo}</td>
                    <td className="px-4 py-2 text-sm">{row.serie}</td>
                    <td className="px-4 py-2 text-sm">{row.motor}</td>
                    <td className="px-4 py-2 text-sm">{row.ano}</td>
                    <td className="px-4 py-2 text-sm">{row.uso}</td>
                    <td className="px-4 py-2 text-sm">{row.valor}</td>
                    <td className="px-4 py-2 text-sm">{row.endosatario}</td>
                    <td className="px-4 py-2 text-sm">{row.documento}</td>
                    <td className="px-4 py-2 text-sm space-x-2">
                      <button
                        className="text-blue-600 hover:underline"
                        onClick={() => openEdit(realIndex)}>
                        Editar
                      </button>
                      <button
                        className="text-red-600 hover:underline"
                        onClick={() => handleDelete(realIndex)}>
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
          disabled={page === 1}>
          Anterior
        </button>
        <span className="text-sm self-center">
          Página {page} de {totalPages}
        </span>
        <button
          className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}>
          Siguiente
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto p-8 relative">
            <button
              className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
              onClick={() => setModalOpen(false)}>
              ×
            </button>
            <h2 className="text-xl font-bold mb-6 text-slate-800">
              {editingIndex !== null ? "Editar" : "Crear"} registro
            </h2>
            <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Placa
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.placa}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, placa: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Marca
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.marca}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, marca: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Modelo
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.modelo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, modelo: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  N° Serie
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.serie}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, serie: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  N° Motor
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.motor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, motor: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Año
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.ano}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, ano: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Uso
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.uso}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, uso: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Valor
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.valor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, valor: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Endosatario
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.endosatario}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, endosatario: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  N° de documento Asegurado
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.documento}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, documento: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
                  onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700">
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
