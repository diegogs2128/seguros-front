import {
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  PaperClipIcon,
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import ApiService from "../../../services/api";
import ModalEditarCupon from "./ModalEditarCupon";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Cupones() {
  const navigate = useNavigate();
  const [cupones, setCupones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [search, setSearch] = useState("");

  const [openEditar, setOpenEditar] = useState(false);
  const [cuponSeleccionado, setCuponSeleccionado] = useState(null);

  useEffect(() => {
    loadCupones();
  }, [page, search]);

  const loadCupones = async () => {
    setLoading(true);
    try {
      const { data, total } = await ApiService.get(
        "/PolizaPrimaCuota/ObtenerPrimasCuotas",
        {
          page,
          pageSize,
          search,
        }
      );
      debugger;
      setCupones(data ?? []);
      setTotal(total ?? 0);
    } catch {
      setCupones([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const handleEditarCupon = async (idPolizaPrimaCuota) => {
    const { data } = await ApiService.get(
      "/PolizaPrimaCuota/ObtenerPrimaCuotaPorId",
      {
        idPrimaCuota: idPolizaPrimaCuota,
      }
    );
    setCuponSeleccionado(data);
    setOpenEditar(true);
  };

  const handleEliminarCupon = async (idPolizaPrimaCuota) => {
    const result = await Swal.fire({
      title: "¿Eliminar cupón?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await ApiService.delete(
          `/PolizaPrimaCuota/Eliminar/${idPolizaPrimaCuota}`
        );

        Swal.fire("Eliminado", "El cupón ha sido eliminado.", "success");
        await loadCupones();
      } catch (error) {
        Swal.fire("Error", error.response.data.message, "error");
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Cupones</h2>
        <div className="relative w-full md:w-72">
          <span className="absolute left-3 top-2.5 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar..."
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl shadow border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-4 py-3">Póliza</th>
              <th className="px-4 py-3">N° Cupón</th>
              <th className="px-4 py-3">Importe</th>
              <th className="px-4 py-3">Comisión</th>
              <th className="px-4 py-3">Moneda</th>
              <th className="px-4 py-3">Emisión</th>
              <th className="px-4 py-3">Vencimiento</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Fecha pago</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-6 text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : cupones.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-6 text-slate-400">
                  No se encontraron cupones.
                </td>
              </tr>
            ) : (
              cupones.map((c) => (
                <tr
                  key={c.idPolizaPrimaCuota}
                  className="hover:bg-slate-50 transition border-b border-slate-100">
                  <td className="px-4 py-3">{c.nroPoliza}</td>
                  <td className="px-4 py-3">{c.numeroCupon}</td>
                  <td className="px-4 py-3">{c.importe}</td>
                  <td className="px-4 py-3">{c.comision}</td>
                  <td className="px-4 py-3">{c.moneda}</td>
                  <td className="px-4 py-3">
                    {c.fechaEmision && c.fechaEmision.substring(0, 10)}
                  </td>
                  <td className="px-4 py-3">
                    {c.fechaVencimiento && c.fechaVencimiento.substring(0, 10)}
                  </td>
                  <td className="px-4 py-3">{c.estadoPago}</td>
                  <td className="px-4 py-3 text-center">
                    {!c.fechaPago ? (
                      <span className="inline-block bg-orange-500 text-white font-semibold px-4 py-1 rounded">
                        NO PAGADO
                      </span>
                    ) : (
                      <span className="inline-block bg-green-500 text-white font-semibold px-4 py-1 rounded">
                        {new Date(c.fechaPago).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className="p-1 rounded hover:bg-slate-200 text-blue-600"
                        title="Adjuntar docs"
                        onClick={() =>
                          navigate(`/documentos/cupon/${c.idPolizaPrimaCuota}`)
                        }>
                        <PaperClipIcon className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        className="p-1 rounded hover:bg-slate-200 text-emerald-600"
                        title="Editar"
                        onClick={() => handleEditarCupon(c.idPolizaPrimaCuota)}>
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        className="p-1 rounded hover:bg-slate-200 text-red-600"
                        title="Eliminar"
                        onClick={() =>
                          handleEliminarCupon(c.idPolizaPrimaCuota)
                        }>
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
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
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50">
          Anterior
        </button>
        <span>
          Página {page} de {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50">
          Siguiente
        </button>
      </div>

      <ModalEditarCupon
        open={openEditar}
        cupon={cuponSeleccionado}
        onClose={() => setOpenEditar(false)}
        onSave={loadCupones}
      />
    </div>
  );
}
