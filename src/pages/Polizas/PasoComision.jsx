import React, { useEffect, useState } from "react";
import { TrashIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import ModalSubComision from "./ComisionCompania";
import CreatableSelect from "react-select/creatable";

export default function PasoComision({
  polizaData,
  compania,
  producto,
  comision,
  onBack,
  onNext,
  dataInicial = {},
  comisionesDisponibles = [],
}) {
  const [ejecutivosComision, setEjecutivosComisiones] = useState([]);
  const [comisiones, setComisiones] = useState([]);
  const [polizaSeleccionada, setPolizaSeleccionada] = useState([]);
  const [comisionSeleccionada, setComisionSeleccionada] = useState("");
  const [nuevoMontoComision, setNuevoMontoComision] = useState("");
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [companiaSeleccionada, setCompaniaSeleccionado] = useState("");
  const [error, setError] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [subcomisiones, setSubcomisiones] = useState(
    dataInicial?.subcomisiones ?? []
  );

  useEffect(() => {
    if (polizaData) {
      cargarDataInicial();
      setPolizaSeleccionada(polizaData);
    }
    // eslint-disable-next-line
  }, [polizaData]);

  const cargarDataInicial = async () => {
    try {
      const [resComercialesComision, resComisiones] = await Promise.all([
        ApiService.get("/RepartoComisiones/Obtener"),
        ApiService.get("/CampaniaComision/ObtenerComisionPorProductoCompania", {
          idProducto: polizaData.productoId,
          idCompania: polizaData.companiaId,
        }),
      ]);
      setEjecutivosComisiones(resComercialesComision.data);

      setComisiones(resComisiones.data);

      const optionsArr = resComisiones.data.map((c) => ({
        value: c.id,
        label: `${c.comision}%`,
        comision: Number(c.comision),
      }));
      setOptions(optionsArr);

      if (resComisiones.data && resComisiones.data.length > 0) {
        setProductoSeleccionado(resComisiones.data[0].productoNombre);
        setCompaniaSeleccionado(resComisiones.data[0].companiaNombre);
        setComisionSeleccionada(resComisiones.data[0].id);
      } else {
        setProductoSeleccionado("");
        setCompaniaSeleccionado("");
        setComisionSeleccionada("");
      }
    } catch {
      setEjecutivosComisiones([]);
      setComisiones([]);
      setOptions([]);
      setProductoSeleccionado("");
      setCompaniaSeleccionado("");
      setComisionSeleccionada("");
    }
  };

  const handleChange = async (option, actionMeta) => {
    if (actionMeta.action === "create-option") {
      // Registrar la nueva comisión y refrescar la lista
      setLoading(true);
      try {
        await ApiService.post("/CampaniaComision/Crear", {
          IdProducto: Number(polizaData.productoId),
          IdCompania: Number(polizaData.companiaId),
          Comision: Number(option.label.replace("%", "")),
        });
        await cargarDataInicial();
        // Buscar la nueva opción por valor
        const nueva = options.find(
          (c) => c.label === `${option.label.replace("%", "")}%`
        );
        setComisionSeleccionada(nueva ? nueva.value : "");
        setNuevoMontoComision(option.label.replace("%", ""));
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Error al guardar");
      }
      setLoading(false);
    } else {
      setComisionSeleccionada(option?.value || "");
      setNuevoMontoComision("");
    }
  };

  const handleAgregarSubModal = (data) => {
    setSubcomisiones((prev) => [...prev, data]);
    setModalOpen(false);
  };

  const eliminarSub = (idx) =>
    setSubcomisiones((prev) => prev.filter((_, i) => i !== idx));

  // === Validaciones ===

  const comisionActual = (() => {
    if (nuevoMontoComision) return Number(nuevoMontoComision);
    const found = options.find((o) => o.value === comisionSeleccionada);
    if (found) return Number(found.label.replace("%", ""));
    return 0;
  })();

  const esComisionPrincipalValida = comisionActual > 0;
  const haySubcomisionesInvalidas = subcomisiones.some(
    (s) => !s.colaborador || !s.comision || Number(s.comision) <= 0
  );
  // *** OBLIGA a tener al menos un colaborador y todos válidos:
  const requiereSubcomisiones =
    subcomisiones.length === 0 || haySubcomisionesInvalidas;

  // === Envío y armado de datos ===

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!esComisionPrincipalValida || requiereSubcomisiones) {
      setError(
        !esComisionPrincipalValida
          ? "La comisión debe ser mayor a 0."
          : "Debe registrar al menos un agente con comisión válida."
      );
      return;
    }
    setError(""); // limpia error

    // Construcción de PolizaColaboradorComision
    const polizaColaboradorComision = subcomisiones.map((s) => ({
      PolizaId: polizaData?.polizaId,
      TrabajadorId: s.colaboradorId ?? s.trabajadorId ?? s.id ?? "",
      PorcentajeComision: Number(s.comision),
    }));

    // Construcción de PolizaComision
    const polizaComision = {
      PolizaId: polizaData?.polizaId,
      CompaniaId: polizaData?.companiaId ?? compania,
      ProductoId: polizaData?.productoId ?? producto,
      PorcentajeComision: comisionActual,
    };

    const nuevoPolizaData = {
      ...polizaData,
      PolizaColaboradorComision: polizaColaboradorComision,
      PolizaComision: polizaComision,
    };

    onNext({
      ...nuevoPolizaData,
      subcomisiones,
      comision: comisionSeleccionada,
      compania,
      producto,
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
              value={companiaSeleccionada}
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1">Producto</label>
            <input
              type="text"
              className="form-input w-full"
              value={productoSeleccionado}
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1">Comisión</label>
            <CreatableSelect
              isClearable
              onChange={handleChange}
              options={options}
              placeholder="Seleccione..."
              formatCreateLabel={(inputValue) => `${inputValue} (nuevo)`}
              value={
                options.find((o) => o.value === comisionSeleccionada) || null
              }
              isDisabled={loading}
            />
          </div>
        </div>
        {/* Validaciones */}
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}

        <div className="mb-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-cyan-700 font-semibold flex items-center gap-1 hover:underline"
          >
            <PlusCircleIcon className="w-5 h-5" />
            Comisión sub-agente / colaborador
          </button>
        </div>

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
                  <tr
                    key={s.repartocomision || idx}
                    className="hover:bg-gray-50"
                  >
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
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalSubComision
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        ejecutivosComision={ejecutivosComision}
        onSubmit={handleAgregarSubModal}
      />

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
          disabled={
            !esComisionPrincipalValida || requiereSubcomisiones || loading
          }
        >
          Siguiente
        </button>
      </div>
    </form>
  );
}
