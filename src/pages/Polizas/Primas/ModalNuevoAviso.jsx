import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";

export default function ModalNuevoAviso({ open, idPoliza, onClose, onSave, emailContext }) {
  const [form, setForm] = useState({
    avisoCobranza: "",
    idTipo: "",
    idMoneda: "",
    numeroDocumento: "",
    numeroCuotas: "1",
    primaNeta: "",
    primaComercial: "",
    primaTotal: "",
    inicioVigencia: "",
    finVigencia: "",
    fechaEmision: "",
    sumaAsegurada: "",
    idFormaPago: "",
    numeroConvenio: "",
    motivo: "",
    porcentajeComision: "",
    comision: "",
    fechaSolicitud: "",
    fechaEntrega: "",
    fechaVencimiento: "",
  });
  const [monedas, setMonedas] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [formaPago, setFormaPago] = useState([]);

  useEffect(() => {
    if (open) {
      cargarDataInicial();
      setForm({
        avisoCobranza: emailContext?.subject || "",
        idTipo: "",
        idMoneda: "",
        numeroDocumento: "",
        numeroCuotas: "1",
        primaNeta: "",
        primaComercial: "",
        primaTotal: "",
        inicioVigencia: "",
        finVigencia: "",
        fechaEmision: "",
        sumaAsegurada: "",
        idFormaPago: "",
        numeroConvenio: "",
        motivo: emailContext?.subject || "",
        porcentajeComision: "",
        comision: "",
        fechaSolicitud: "",
        fechaEntrega: "",
        fechaVencimiento: "",
      });
    }
  }, [open]);

  const cargarDataInicial = async () => {
    try {
      const [resMonedas, resFormaPago, resTipos] = await Promise.all([
        ApiService.get("/Moneda/Obtener"),
        ApiService.get("/FormaPago/Obtener"),
        ApiService.get("/PolizaEstado/Obtener"),
      ]);
      setMonedas(resMonedas.data);
      setFormaPago(resFormaPago.data);
      setTipos(resTipos.data);
    } catch {
      setMonedas([]);
      setFormaPago([]);
      setTipos([]);
    }
  };

  useEffect(() => {
    if (form.primaNeta && !isNaN(Number(form.primaNeta))) {
      const primaNeta = Number(form.primaNeta);
      const primaComercial = primaNeta * 1.03;
      const primaTotal = primaNeta * 1.2154;
      setForm((f) => ({
        ...f,
        primaComercial: primaComercial.toFixed(2),
        primaTotal: primaTotal.toFixed(2),
      }));
    } else {
      setForm((f) => ({ ...f, primaComercial: "", primaTotal: "" }));
    }
  }, [form.primaNeta]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };
  const handlePorcentajeComision = (e) => {
    const porcentajeComision = e.target.value;
    const primaNeta = parseFloat(form.primaNeta || 0);
    const comision = (
      (primaNeta * parseFloat(porcentajeComision || 0)) /
      100
    ).toFixed(2);
    setForm((f) => ({
      ...f,
      porcentajeComision,
      comision: isNaN(comision) ? "" : comision,
    }));
  };

  const handleComision = (e) => {
    const comision = e.target.value;
    const primaNeta = parseFloat(form.primaNeta || 0);
    const porcentajeComision =
      primaNeta !== 0
        ? ((parseFloat(comision || 0) * 100) / primaNeta).toFixed(2)
        : "";
    setForm((f) => ({
      ...f,
      comision,
      porcentajeComision: isNaN(porcentajeComision) ? "" : porcentajeComision,
    }));
  };

  const handlePrimaNeta = (e) => {
    const primaNeta = e.target.value;
    const porcentajeComision = parseFloat(form.porcentajeComision || 0);
    const comision = (
      (parseFloat(primaNeta || 0) * porcentajeComision) /
      100
    ).toFixed(2);
    setForm((f) => ({
      ...f,
      primaNeta,
      comision: isNaN(comision) ? "" : comision,
    }));
  };
  const handleGuardar = async (e) => {
    e.preventDefault();
    try {
      const data = {
        IdPoliza: idPoliza,
        AvisoCobranza: form.avisoCobranza,
        IdTipo: Number(form.idTipo || 0),
        IdMoneda: Number(form.idMoneda || 0),
        NumeroDocumento: form.numeroDocumento,
        NumeroCuotas: Number(form.numeroCuotas || 1),
        PrimaNeta: Number(form.primaNeta || 0),
        PrimaComercial: Number(form.primaComercial || 0),
        PrimaTotal: Number(form.primaTotal || 0),
        InicioVigencia: form.inicioVigencia || null,
        FinVigencia: form.finVigencia || null,
        FechaEmision: form.fechaEmision || null,
        SumaAsegurada: Number(form.sumaAsegurada || 0),
        IdFormaPago: Number(form.idFormaPago || 0),
        NumeroConvenio: form.numeroConvenio,
        Motivo: form.motivo,
        PorcentajeComision: Number(form.porcentajeComision || 0),
        Comision: Number(form.comision || 0),
        FechaSolicitud: form.fechaSolicitud || null,
        FechaEntrega: form.fechaEntrega || null,
        FechaVencimiento: form.fechaVencimiento || null,
        GraphMessageId: emailContext?.id || null,
      };
      await ApiService.post("/PolizaPrima/Crear", data);
      onSave();
      onClose();
    } catch (err) {
      alert("No se pudo guardar el aviso.");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-auto p-8 relative">
        <button
          className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}>
          ×
        </button>
        <h2 className="text-2xl font-bold mb-6 text-slate-800">
          Nuevo Aviso de Cobranza
        </h2>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
          onSubmit={handleGuardar}>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Aviso Cobro
            </label>
            <input
              className="form-input w-full"
              name="avisoCobranza"
              value={form.avisoCobranza}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Tipo
            </label>
            <select
              className="form-select w-full"
              name="idTipo"
              value={form.idTipo}
              onChange={handleChange}
              required>
              <option value="">Seleccione...</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              N° Documento
            </label>
            <input
              className="form-input w-full"
              name="numeroDocumento"
              value={form.numeroDocumento}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              N° Cuotas
            </label>
            <input
              type="number"
              min="1"
              className="form-input w-full"
              name="numeroCuotas"
              value={form.numeroCuotas}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Moneda
            </label>
            <select
              className="form-select w-full"
              name="idMoneda"
              value={form.idMoneda}
              onChange={handleChange}>
              <option value="">Seleccione...</option>
              {monedas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Neta
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="primaNeta"
              value={form.primaNeta}
              onChange={handlePrimaNeta}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Comercial
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="primaComercial"
              value={form.primaComercial}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  [e.target.name]: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Prima Total
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="primaTotal"
              value={form.primaTotal}
              required
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  [e.target.name]: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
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
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Fin Vigencia
            </label>
            <input
              type="date"
              className="form-input w-full"
              name="finVigencia"
              value={form.finVigencia}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Fecha Emisión
            </label>
            <input
              type="date"
              className="form-input w-full"
              name="fechaEmision"
              value={form.fechaEmision}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Suma Asegurada
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="sumaAsegurada"
              value={form.sumaAsegurada}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Forma Pago
            </label>
            <select
              className="form-select w-full"
              name="idFormaPago"
              value={form.idFormaPago}
              onChange={handleChange}
              required>
              <option value="">Seleccione...</option>
              {formaPago.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              N° Convenio
            </label>
            <input
              className="form-input w-full"
              name="numeroConvenio"
              value={form.numeroConvenio}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Motivo
            </label>
            <input
              className="form-input w-full"
              name="motivo"
              value={form.motivo}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              % Comisión
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="porcentajeComision"
              value={form.porcentajeComision}
              onChange={handlePorcentajeComision}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Comisión
            </label>
            <input
              type="number"
              step="0.01"
              className="form-input w-full"
              name="comision"
              value={form.comision}
              onChange={handleComision}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Solicitada
            </label>
            <input
              type="date"
              className="form-input w-full"
              name="fechaSolicitud"
              value={form.fechaSolicitud}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Entregada
            </label>
            <input
              type="date"
              className="form-input w-full"
              name="fechaEntrega"
              value={form.fechaEntrega}
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Vencimiento
            </label>
            <input
              type="date"
              className="form-input w-full"
              name="fechaVencimiento"
              value={form.fechaVencimiento}
              onChange={handleChange}
            />
          </div>
          <div className="col-span-2 flex justify-end gap-3 mt-8">
            <button
              type="button"
              className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
              onClick={onClose}>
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
  );
}
