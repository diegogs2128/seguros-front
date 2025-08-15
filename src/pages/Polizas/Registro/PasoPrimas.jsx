import React, { useEffect, useState } from "react";
import ApiService from "../../../services/api";
import Swal from "sweetalert2";

export default function PasoPrimas({ polizaData = {}, onBack, onNext }) {
  const [polizaEstado, setPolizaEstado] = useState([]);
  const [formaPago, setFormaPago] = useState([]);
  const [form, setForm] = useState({
    avisoCobranza: "",
    polizaEstadoId: "",
    nroDocumento: "",
    nroCuotas: "",
    primaNeta: "",
    primaTotal: "",
    primaComercial: "",
    porcentajeGastos: "0",
    inicioVigencia: "",
    finVigencia: "",
    fechaEmision: "",
    sumaAsegurada: "0",
    formaPago: "",
    nroConvenio: "",
    motivo: "",
    ...polizaData.primas,
  });

  useEffect(() => {
    if (polizaData) {
      cargarDataInicial();
    }
  }, [polizaData]);

  const cargarDataInicial = async () => {
    try {
      const [resEstados, resFormaPago] = await Promise.all([
        ApiService.get("/PolizaEstado/Obtener"),
        ApiService.get("/FormaPago/Obtener"),
      ]);
      setPolizaEstado(resEstados.data);
      setFormaPago(resFormaPago.data);
    } catch {
      setPolizaEstado([]);
      setFormaPago([]);
    }
  };

  useEffect(() => {
    if (form.primaNeta && !isNaN(Number(form.primaNeta))) {
      const primaNeta = Number(form.primaNeta);
      const primaComercial = primaNeta * 1.03;
      const primaTotal = primaNeta * 1.2154;
      setForm((prev) => ({
        ...prev,
        primaComercial: primaComercial.toFixed(2),
        primaTotal: primaTotal.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        primaComercial: "",
        primaTotal: "",
      }));
    }
  }, [form.primaNeta]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const camposObligatorios = {
    avisoCobranza: "Aviso de cobranza",
    polizaEstadoId: "Estado de póliza",
    nroCuotas: "Número de cuotas",
    primaNeta: "Prima neta",
    primaTotal: "Prima total",
    inicioVigencia: "Inicio de vigencia",
    finVigencia: "Fin de vigencia",
    fechaEmision: "Fecha de emisión",
    formaPago: "Forma de pago",
  };

  const validarCampos = () =>
    Object.keys(camposObligatorios).filter((campo) => !form[campo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const faltantes = validarCampos();
    if (faltantes.length) {
      const nombres = faltantes.map((c) => camposObligatorios[c]).join(", ");
      Swal.fire("Campos obligatorios", `Faltan: ${nombres}`, "warning");
      return;
    }
    const polizaPrima = {
      PolizaId: polizaData?.polizaId,
      AvisoCobranza: form.avisoCobranza,
      PolizaEstadoId: form.polizaEstadoId,
      NroDocumento: form.nroDocumento,
      NroCuotas: form.nroCuotas,
      PrimaNeta: form.primaNeta,
      PrimaComercial: form.primaComercial,
      PrimaTotal: form.primaTotal,
      PorcentajeGastos: form.porcentajeGastos,
      InicioVigencia: form.inicioVigencia,
      FinVigencia: form.finVigencia,
      FechaEmision: form.fechaEmision,
      SumaAsegurada: form.sumaAsegurada,
      FormaPago: form.formaPago,
      NroConvenio: form.nroConvenio,
      Motivo: form.motivo,
    };

    onNext({
      ...polizaData,
      primas: form,
      PolizaPrima: polizaPrima,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow">
        {/* Campaña Comisión */}
        <div className="mb-6">
          <h2 className="font-semibold text-lg mb-3">Campaña Comisión</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-1">Aviso Cobranza</label>
              <input
                type="text"
                className="form-input w-full"
                name="avisoCobranza"
                value={form.avisoCobranza}
                onChange={handleChange}
                placeholder="Ingresar Aviso de Cobranza"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Tipo</label>
              <select
                name="polizaEstadoId"
                onChange={handleChange}
                className="form-select w-full"
                value={form.polizaEstadoId}
                required>
                <option value="">Seleccione...</option>
                {polizaEstado.map((pe) => (
                  <option key={pe.id} value={pe.id}>
                    {pe.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Nro. Documento</label>
              <input
                type="text"
                className="form-input w-full"
                name="nroDocumento"
                value={form.nroDocumento}
                onChange={handleChange}
                placeholder="Ingresar N° de documento"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Nro. de cuotas</label>
              <input
                type="number"
                min="1"
                className="form-input w-full"
                name="nroCuotas"
                value={form.nroCuotas}
                onChange={handleChange}
                placeholder="Ingresar cantidad de cuotas"
              />
            </div>
          </div>
        </div>

        {/* Primas */}
        <div className="mb-6">
          <h2 className="font-semibold text-lg mb-3">Primas</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-1">Prima Neta</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input w-full"
                name="primaNeta"
                value={form.primaNeta}
                onChange={handleChange}
                required
                placeholder="Ingresar prima neta"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">
                Prima Comercial
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input w-full"
                name="primaComercial"
                value={form.primaComercial}
                placeholder="Prima comercial"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    [e.target.name]: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Total</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input w-full"
                name="primaTotal"
                value={form.primaTotal}
                required
                placeholder="Prima total"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    [e.target.name]: e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1">% Impuestos</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input w-full"
                name="porcentajeGastos"
                value={form.porcentajeGastos}
                onChange={handleChange}
                placeholder="% Gastos"
              />
            </div>
          </div>
        </div>

        {/* Vigencia, Forma de Pago */}
        <div className="mb-6">
          <h2 className="font-semibold text-lg mb-3">
            Vigencia, Forma de Pago
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1">
                Inicio Vigencia
              </label>
              <input
                type="date"
                className="form-input w-full"
                name="inicioVigencia"
                value={form.inicioVigencia}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Fin Vigencia</label>
              <input
                type="date"
                className="form-input w-full"
                name="finVigencia"
                value={form.finVigencia}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">
                Fecha de Emisión
              </label>
              <input
                type="date"
                className="form-input w-full"
                name="fechaEmision"
                value={form.fechaEmision}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Suma Asegurada, Motivo */}
        <div className="mb-6">
          <h2 className="font-semibold text-lg mb-3">Suma Asegurada, Motivo</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1">Suma Asegurada</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input w-full"
                name="sumaAsegurada"
                value={form.sumaAsegurada}
                onChange={handleChange}
                placeholder="Ingresar monto de la suma asegurada"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Forma de Pago</label>
              <select
                name="formaPago"
                onChange={handleChange}
                className="form-select w-full"
                value={form.formaPago}
                required>
                <option value="">Seleccione...</option>
                {formaPago.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1">Nro. Convenio</label>
              <input
                type="text"
                className="form-input w-full"
                name="nroConvenio"
                value={form.nroConvenio}
                onChange={handleChange}
                placeholder="Ingresar el N° de convenio"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium mb-1">Motivo</label>
            <input
              type="text"
              className="form-input w-full"
              name="motivo"
              value={form.motivo}
              onChange={handleChange}
              placeholder="Ingresar motivo"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          type="button"
          className="px-5 py-2 rounded bg-gray-200 hover:bg-gray-300"
          onClick={onBack}>
          Anterior
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold">
          Siguiente
        </button>
      </div>
    </form>
  );
}
