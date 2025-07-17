import React, { useState, useEffect } from "react";
import ApiService from "../../services/api";
import CreateModal from "./Create";
import EditModal from "./Edit";
import ConfirmDeleteModal from "./Delete";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";

export default function RepartoGeneralComisiones() {
  const [rows, setRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteData, setDeleteData] = useState(null);

  const loadRows = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get("/RepartoComisiones", {
        search,
        page,
        pageSize,
      });
      setRows(data);
      setTotalRows(data.length > 0 ? data[0].totalRows : 0);
    } catch {
      setRows([]);
      setTotalRows(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRows();
  }, [page, search]);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <div className="flex justify-between mb-4 items-center">
        <h1 className="text-2xl font-bold">Reparto General Comisiones</h1>
        <button
          className="bg-cyan-600 text-white px-4 py-2 rounded-lg"
          onClick={() => setCreateOpen(true)}
        >
          Nuevo Reparto
        </button>
      </div>
      <input
        className="form-input w-full mb-3"
        placeholder="Buscar sub-ejecutivo o comisión..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 bg-white">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Sub-Ejecutivo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Comisión
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Activo
              </th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-6">
                  Cargando...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6">
                  Sin resultados
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{row.ejecutivo}</td>
                  <td className="px-4 py-2">{row.comision}%</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        row.activo
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {row.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => {
                        setEditData(row);
                        setEditOpen(true);
                      }}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => {
                        setDeleteData(row);
                        setDeleteOpen(true);
                      }}
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginador */}
      <div className="flex justify-end items-center gap-4 mt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-60"
        >
          Anterior
        </button>
        <span>
          Página <b>{page}</b> de <b>{Math.ceil(totalRows / pageSize) || 1}</b>
        </span>
        <button
          disabled={page * pageSize >= totalRows}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-60"
        >
          Siguiente
        </button>
      </div>

      {/* Modales */}
      <CreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={loadRows}
      />
      <EditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={loadRows}
        dataInicial={editData}
      />
      <ConfirmDeleteModal
        open={deleteOpen}
        title="¿Eliminar reparto?"
        message={
          deleteData
            ? `¿Eliminar el reparto de ${deleteData.subEjecutivoNombre}?`
            : ""
        }
        onCancel={() => setDeleteOpen(false)}
        onConfirm={async () => {
          if (deleteData) {
            await ApiService.delete(
              `/RepartoGeneralComision/Eliminar/${deleteData.repartoGeneralComisionId}`
            );
            setDeleteOpen(false);
            loadRows();
          }
        }}
      />
    </div>
  );
}
