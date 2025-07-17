import React, { useState, useEffect } from "react";
import { TrashIcon } from "@heroicons/react/24/outline";

export default function ModalSubComision({
  open,
  onClose,
  ejecutivosComision = [],
  onSubmit,
}) {
  const [colaborador, setColaborador] = useState("");
  const [nroDocumento, setNroDocumento] = useState("");
  const [comision, setComision] = useState("");
  const [repartocomision, setRepartoComision] = useState("");

  useEffect(() => {
    setColaborador("");
    setNroDocumento("");
    setComision("");
  }, [open]);

  useEffect(() => {
    const exec = ejecutivosComision.find((x) => x.ejecutivo === colaborador);
    debugger;
    setNroDocumento(exec?.documento || "");
    setComision(exec?.comision || "");
    setRepartoComision(exec?.id || "");
  }, [colaborador, ejecutivosComision]);

  if (!open) return null;

  return (
    <div className="fixed z-40 inset-0 flex items-center justify-center">
      {/* --- Overlay oscuro detrás --- */}
      <div className="absolute inset-0 bg-black opacity-40"></div>
      {/* --- Modal encima --- */}
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md shadow-lg z-10">
        <button
          onClick={onClose}
          className="absolute right-2 top-2 text-2xl text-gray-400 hover:text-gray-600"
        >
          &times;
        </button>
        <h3 className="text-xl font-semibold mb-4">
          AgregarSub- agente / Colaborador
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Colaborador
            </label>
            <select
              className="form-select w-full"
              value={colaborador}
              onChange={(e) => setColaborador(e.target.value)}
              required
            >
              <option value="" disabled>
                Seleccione...
              </option>
              {ejecutivosComision.map((e) => (
                <option key={e.id} value={e.ejecutivo}>
                  {e.ejecutivo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Nro. de Documento
            </label>
            <input
              type="text"
              className="form-input w-full"
              value={nroDocumento}
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Comisión</label>
            <input
              type="number"
              className="form-input w-full"
              value={comision}
              min={0}
              step="0.01"
              onChange={(e) => setComision(e.target.value)}
              placeholder="Ej: 40.00"
              required
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-100 border hover:bg-gray-200"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              if (colaborador && nroDocumento && comision) {
                onSubmit({
                  repartocomision,
                  colaborador,
                  nroDocumento,
                  comision,
                });
              }
            }}
            className="px-4 py-2 rounded bg-cyan-600 text-white font-semibold hover:bg-cyan-700"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
