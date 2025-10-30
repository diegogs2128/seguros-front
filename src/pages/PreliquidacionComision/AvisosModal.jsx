import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";

export default function AvisosModal({ open, onClose, onAdd }) {
  const [avisos, setAvisos] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  // Keep track of the full objects selected by the user
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (open) {
      fetchAvisos();
    }
  }, [open, search, page]);

  const fetchAvisos = async () => {
    setLoading(true);
    try {
      const { data, total: totalItems } = await ApiService.get(
        "/PolizaPrima/ObtenerPrimasDetalleLiquidacion",
        { search, page, pageSize }
      );
      setAvisos(data || []);
      setTotal(totalItems || 0);
    } catch {
      setAvisos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  // Adds or removes an aviso object from the selection
  const handleToggle = (aviso) => {
    if (selected.some((i) => i.idPolizaPrima === aviso.idPolizaPrima)) {
      setSelected(selected.filter((i) => i.idPolizaPrima !== aviso.idPolizaPrima));
    } else {
      setSelected([...selected, aviso]);
    }
  };

  const handleAdd = async () => {
    await onAdd(selected);
    setSelected([]);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl p-6 relative">
        <button className="absolute top-4 right-4" onClick={onClose}>
          ×
        </button>
        <h3 className="text-lg font-bold mb-4">Seleccionar Avisos</h3>
        <input
          type="text"
          className="form-input w-full mb-4"
          placeholder="Buscar aviso..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <div className="overflow-auto max-h-96">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-2"></th>
                <th className="px-4 py-2 text-left">Aviso</th>
                <th className="px-4 py-2 text-left">Póliza</th>
                <th className="px-4 py-2 text-left">Moneda</th>
                <th className="px-4 py-2 text-left">Importe Neto</th>
                <th className="px-4 py-2 text-left">% Comisión</th>
                <th className="px-4 py-2 text-left">Monto Comisión</th>
                <th className="px-4 py-2 text-left">Inicio Vigencia</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-4">
                    Cargando...
                  </td>
                </tr>
              ) : avisos.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-4">
                    Sin resultados
                  </td>
                </tr>
              ) : (
                avisos.map((a) => (
                  <tr key={a.idPolizaPrima} className="border-b last:border-0">
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={selected.some((s) => s.idPolizaPrima === a.idPolizaPrima)}
                        onChange={() => handleToggle(a)}
                      />
                    </td>
                    <td className="px-4 py-2">{a.avisoCobranza}</td>
                    <td className="px-4 py-2">{a.numero}</td>
                    <td className="px-4 py-2">{a.moneda}</td>
                    <td className="px-4 py-2">{Number(a.primaNeta).toFixed(2)}</td>
                    <td className="px-4 py-2">{a.porcentajeComision}</td>
                    <td className="px-4 py-2">{Number(a.importeComision).toFixed(2)}</td>
                    <td className="px-4 py-2">
                      {a.inicioVigencia
                        ? new Date(a.inicioVigencia).toLocaleDateString("es-PE")
                        : ""}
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
        <div className="flex justify-end gap-3 mt-4">
          <button className="bg-gray-100 px-6 py-2 rounded" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="bg-blue-600 text-white px-6 py-2 rounded font-semibold"
            onClick={handleAdd}
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
