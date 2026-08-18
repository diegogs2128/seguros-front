import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import CreateModal from "./Create";
import EditModal from "./Edit";
import DeleteModal from "./Delete";
import FacturaModal from "./FacturaModal";
import {
  PencilSquareIcon,
  TrashIcon,
  DocumentPlusIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";

export default function PreliquidacionComision() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [facturaOpen, setFacturaOpen] = useState(false);
  const [facturaRow, setFacturaRow] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const loadRows = async () => {
    setLoading(true);
    try {
      const res = await ApiService.get("/PreliquidacionComision", {
        page,
        pageSize,
        search,
      });
      setRows(res.data || res);
      setTotal(res.total || 0);
    } catch {
      setRows([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRows();
  }, [page, search]);

  const handleDelete = async () => {
    if (!deleteRow) return;
    try {
      await ApiService.delete(`/PreliquidacionComision/Eliminar/${deleteRow.id}`);
      setDeleteOpen(false);
      setDeleteRow(null);
      loadRows();
    }catch(e){
       Swal.fire("Error", e.response.data.message, "error");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Preliquidaciones
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra las preliquidaciones registradas.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setCreateOpen(true)}
        >
          Nueva preliquidación
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por código o compañía..."
          className="form-input w-full border border-slate-300 rounded-lg px-3 py-2"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>

      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Código
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Compañía
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Moneda
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Tipo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Fecha Pago
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Importe
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Factura
              </th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  Cargando...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                  Sin resultados
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2">{row.codigo}</td>
                  <td className="px-4 py-2">{row.companiaNombre}</td>
                  <td className="px-4 py-2">{row.moneda}</td>
                  <td className="px-4 py-2">{row.tipoNombre}</td>
                  <td className="px-4 py-2">
                    {row.fechaPago
                      ? new Date(row.fechaPago).toLocaleDateString("es-PE")
                      : ""}
                  </td>
                  <td className="px-4 py-2">{row.importe}</td>
                  <td className="px-4 py-2">{row.estadoNombre}</td>
                  <td className="px-4 py-2">
                    {row.numeroFactura ? (
                      <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        {row.numeroFactura}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">Sin factura</span>
                    )}
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      className={`p-1 rounded ${row.numeroFactura ? "hover:bg-emerald-100 text-emerald-600" : "hover:bg-amber-100 text-amber-600"}`}
                      title={row.numeroFactura ? "Ver factura" : "Emitir factura"}
                      onClick={() => {
                        setFacturaRow(row);
                        setFacturaOpen(true);
                      }}
                    >
                      <DocumentTextIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-blue-100 text-blue-600"
                      title="Editar"
                      onClick={() => {
                        setSelectedRow(row);
                        setEditOpen(true);
                      }}
                    >
                      <PencilSquareIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-emerald-100 text-emerald-600"
                      title="Avisos de cobranzas"
                      onClick={() =>
                        navigate(`/preliquidacion/${row.id}/avisos`)
                      }
                    >
                      <DocumentPlusIcon className="w-5 h-5" />
                    </button>
                    <button
                      className="p-1 rounded hover:bg-red-100 text-red-500"
                      title="Eliminar"
                      onClick={() => {
                        setDeleteRow(row);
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

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Anterior
        </button>
        <span>
          Página {page} de {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>

      <CreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={loadRows}
      />
      <EditModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={loadRows}
        dataInicial={selectedRow}
      />
      <DeleteModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        registro={deleteRow}
      />
      <FacturaModal
        open={facturaOpen}
        onClose={() => setFacturaOpen(false)}
        preliquidacion={facturaRow}
        onSaved={loadRows}
      />
    </div>
  );
}
