import React, { useEffect, useState } from "react";
import { PlusCircleIcon } from "@heroicons/react/24/outline";

// Recibe props: compania, producto, comision, onBack, onNext, dataInicial
export default function PasoComision({
  compania,
  producto,
  comision,
  onBack,
  onNext,
  dataInicial = {},
  comisionesDisponibles = [],
}) {
  // Subcomisiones: lista de { nroDocumento, colaborador, comision }
  const [subcomisiones, setSubcomisiones] = useState(
    dataInicial?.subcomisiones ?? []
  );

  const [nuevaSub, setNuevaSub] = useState({
    nroDocumento: "",
    colaborador: "",
    comision: "",
  });

  // Comisión seleccionada (si es combo)
  const [comisionSeleccionada, setComisionSeleccionada] = useState(
    dataInicial?.comisionSeleccionada ?? comision ?? ""
  );

  // Maneja agregar subagente/colaborador
  const agregarSub = () => {
    if (!nuevaSub.nroDocumento || !nuevaSub.colaborador || !nuevaSub.comision)
      return;
    setSubcomisiones((prev) => [...prev, nuevaSub]);
    setNuevaSub({ nroDocumento: "", colaborador: "", comision: "" });
  };

  // Eliminar fila
  const eliminarSub = (idx) =>
    setSubcomisiones((prev) => prev.filter((_, i) => i !== idx));

  // Formulario principal
  const handleSubmit = (e) => {
    e.preventDefault();
    onNext({
      compania,
      producto,
      comision: comisionSeleccionada,
      subcomisiones,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow">
        <h2 className="font-semibold text-lg mb-3">Campaña Comisión</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="text-sm font-medium mb-1">Compañía</label>
            <input
              type="text"
              className="form-input w-full"
              value={compania || ""}
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1">Producto</label>
            <input
              type="text"
              className="form-input w-full"
              value={producto || ""}
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1">Comisión</label>
            <select
              className="form-select w-full"
              value={comisionSeleccionada}
              onChange={(e) => setComisionSeleccionada(e.target.value)}
              required
            >
              <option value="">Seleccione</option>
              {(comisionesDisponibles.length
                ? comisionesDisponibles
                : [comision]
              ).map((c, idx) => (
                <option key={idx} value={c}>
                  {c}%
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-2">
          <button
            type="button"
            onClick={agregarSub}
            className="text-cyan-700 font-semibold flex items-center gap-1 hover:underline"
          >
            <PlusCircleIcon className="w-5 h-5" />
            Comisión sub-agente / colaborador
          </button>
        </div>

        {/* Formulario inline para nueva subcomisión */}
        <div className="grid grid-cols-12 gap-2 mb-2">
          <div className="col-span-4">
            <input
              className="form-input w-full"
              placeholder="Nro. Documento"
              value={nuevaSub.nroDocumento}
              onChange={(e) =>
                setNuevaSub((s) => ({ ...s, nroDocumento: e.target.value }))
              }
            />
          </div>
          <div className="col-span-5">
            <input
              className="form-input w-full"
              placeholder="Colaborador"
              value={nuevaSub.colaborador}
              onChange={(e) =>
                setNuevaSub((s) => ({ ...s, colaborador: e.target.value }))
              }
            />
          </div>
          <div className="col-span-2">
            <input
              className="form-input w-full"
              placeholder="Comisión (%)"
              type="number"
              min="0"
              step="0.01"
              value={nuevaSub.comision}
              onChange={(e) =>
                setNuevaSub((s) => ({ ...s, comision: e.target.value }))
              }
            />
          </div>
          <div className="col-span-1 flex justify-center items-center">
            <button
              type="button"
              className="text-cyan-600 font-bold hover:underline px-2 py-1"
              onClick={agregarSub}
              title="Agregar"
            >
              +
            </button>
          </div>
        </div>

        {/* Tabla de subcomisiones */}
        <div className="overflow-x-auto">
          <table className="min-w-full mt-3 border-t">
            <thead>
              <tr className="text-xs text-gray-600">
                <th className="py-2 px-2 text-left font-semibold">
                  NRO. DOCUMENTO
                </th>
                <th className="py-2 px-2 text-left font-semibold">
                  COLABORADOR
                </th>
                <th className="py-2 px-2 text-left font-semibold">COMISIÓN</th>
                <th className="py-2 px-2"></th>
              </tr>
            </thead>
            <tbody>
              {subcomisiones.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-gray-400">
                    Sin sub-comisiones registradas
                  </td>
                </tr>
              ) : (
                subcomisiones.map((s, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="py-2 px-2">{s.nroDocumento}</td>
                    <td className="py-2 px-2">{s.colaborador}</td>
                    <td className="py-2 px-2">{s.comision}%</td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        className="text-red-500 font-bold px-2"
                        title="Eliminar"
                        onClick={() => eliminarSub(idx)}
                      >
                        x
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          type="button"
          className="px-5 py-2 rounded bg-gray-200 hover:bg-gray-300"
          onClick={onBack}
        >
          Anterior
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold"
        >
          Siguiente
        </button>
      </div>
    </form>
  );
}
