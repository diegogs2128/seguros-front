import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import {
  extractItems,
  normalizeCatalog,
  toNumberOrNull,
  toDecimalOrNull,
  toDateTimeValue,
  toInputDate,
} from "./utils";

const buildFormFromSiniestro = (siniestro) => {
  if (!siniestro) return null;
  return {
    siniestroId:
      siniestro.siniestroId ??
      siniestro.SiniestroId ??
      siniestro.id ??
      siniestro.Id ??
      "",
    polizaId: siniestro.polizaId ?? siniestro.PolizaId ?? "",
    numeroCompania:
      siniestro.numeroCompania ?? siniestro.NumeroCompania ?? "",
    numeroBroker: siniestro.numeroBroker ?? siniestro.NumeroBroker ?? "",
    siniestroTipoId:
      siniestro.siniestroTipoId ??
      siniestro.SiniestroTipoId ??
      siniestro.tipoId ??
      siniestro.TipoId ??
      "",
    causaSiniestroId:
      siniestro.causaSiniestroId ??
      siniestro.CausaSiniestroId ??
      "",
    siniestroEstadoId:
      siniestro.siniestroEstadoId ??
      siniestro.SiniestroEstadoId ??
      siniestro.estadoId ??
      siniestro.EstadoId ??
      "",
    fechaOcurrencia: toInputDate(
      siniestro.fechaOcurrencia ?? siniestro.FechaOcurrencia
    ),
    fechaAviso: toInputDate(siniestro.fechaAviso ?? siniestro.FechaAviso),
    fechaApertura: toInputDate(
      siniestro.fechaApertura ?? siniestro.FechaApertura
    ),
    fechaCierre: toInputDate(siniestro.fechaCierre ?? siniestro.FechaCierre),
    monedaId: siniestro.monedaId ?? siniestro.MonedaId ?? "",
    montoDeducible:
      siniestro.montoDeducible ?? siniestro.MontoDeducible ?? "",
    tipoDeducibleId:
      siniestro.tipoDeducibleId ??
      siniestro.TipoDeducibleId ??
      "",
    porcentajeDeducible:
      siniestro.porcentajeDeducible ??
      siniestro.PorcentajeDeducible ??
      "",
    descripcionHechos:
      siniestro.descripcionHechos ??
      siniestro.DescripcionHechos ??
      "",
    direccionSiniestro:
      siniestro.direccionSiniestro ??
      siniestro.DireccionSiniestro ??
      "",
    latitud: siniestro.latitud ?? siniestro.Latitud ?? "",
    longitud: siniestro.longitud ?? siniestro.Longitud ?? "",
    responsableId:
      siniestro.responsableId ?? siniestro.ResponsableId ?? "",
    ajustadorExterno:
      Boolean(
        siniestro.ajustadorExterno ?? siniestro.AjustadorExterno ?? false
      ),
    prioridad: siniestro.prioridad ?? siniestro.Prioridad ?? "",
    flagPosibleFraude:
      Boolean(
        siniestro.flagPosibleFraude ??
          siniestro.FlagPosibleFraude ??
          false
      ),
    fechaRegistro:
      toInputDate(siniestro.fechaRegistro ?? siniestro.FechaRegistro) ||
      new Date().toISOString().slice(0, 10),
    fechaActualizacion: toInputDate(
      siniestro.fechaActualizacion ?? siniestro.FechaActualizacion
    ),
  };
};

export default function EditSiniestroModal({ open, siniestro, onClose, onSaved }) {
  const [form, setForm] = useState(buildFormFromSiniestro(siniestro));
  const [catalogos, setCatalogos] = useState({
    estados: [],
    tipos: [],
    causas: [],
    deducibles: [],
    monedas: [],
  });
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(buildFormFromSiniestro(siniestro));
    setError("");
    cargarCatalogos();
  }, [open, siniestro]);

  const cargarCatalogos = async () => {
    setCatalogLoading(true);
    try {
      const [resEstados, resTipos, resCausas, resDeducibles, resMonedas] =
        await Promise.all([
          ApiService.get("/SiniestroCatalogo/Estados", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/Tipos", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/Causas", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/TiposDeducible", {
            pageSize: 200,
          }),
          ApiService.get("/Moneda/Obtener"),
        ]);
      setCatalogos({
        estados: normalizeCatalog(extractItems(resEstados)),
        tipos: normalizeCatalog(extractItems(resTipos)),
        causas: normalizeCatalog(extractItems(resCausas)),
        deducibles: normalizeCatalog(extractItems(resDeducibles)),
        monedas: normalizeCatalog(extractItems(resMonedas)),
      });
    } catch (err) {
      console.error("Error cargando catálogos", err);
      setCatalogos({ estados: [], tipos: [], causas: [], deducibles: [], monedas: [] });
    }
    setCatalogLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form?.siniestroId) {
      setError("No se encontró el identificador del siniestro");
      return;
    }
    if (!form.polizaId || !form.siniestroTipoId || !form.siniestroEstadoId) {
      setError("Complete los campos obligatorios marcados con *");
      return;
    }
    if (!form.fechaOcurrencia || !form.descripcionHechos || !form.direccionSiniestro) {
      setError("Debe indicar fecha de ocurrencia, descripción y dirección del siniestro");
      return;
    }

    setLoading(true);
    try {
      await ApiService.put(`/Siniestro/${form.siniestroId}`, {
        SiniestroId: Number(form.siniestroId),
        PolizaId: Number(form.polizaId),
        NumeroCompania: form.numeroCompania || null,
        NumeroBroker: form.numeroBroker || null,
        SiniestroTipoId: Number(form.siniestroTipoId),
        CausaSiniestroId: toNumberOrNull(form.causaSiniestroId),
        SiniestroEstadoId: Number(form.siniestroEstadoId),
        FechaOcurrencia: toDateTimeValue(form.fechaOcurrencia),
        FechaAviso: toDateTimeValue(form.fechaAviso),
        FechaApertura: toDateTimeValue(form.fechaApertura),
        FechaCierre: toDateTimeValue(form.fechaCierre),
        MonedaId: toNumberOrNull(form.monedaId),
        MontoDeducible: toDecimalOrNull(form.montoDeducible),
        TipoDeducibleId: toNumberOrNull(form.tipoDeducibleId),
        PorcentajeDeducible: toDecimalOrNull(form.porcentajeDeducible),
        DescripcionHechos: form.descripcionHechos,
        DireccionSiniestro: form.direccionSiniestro,
        Latitud: toDecimalOrNull(form.latitud),
        Longitud: toDecimalOrNull(form.longitud),
        ResponsableId: toNumberOrNull(form.responsableId),
        AjustadorExterno: Boolean(form.ajustadorExterno),
        Prioridad: form.prioridad || null,
        FlagPosibleFraude: Boolean(form.flagPosibleFraude),
        FechaRegistro:
          toDateTimeValue(form.fechaRegistro) ?? new Date().toISOString(),
        FechaActualizacion: toDateTimeValue(form.fechaActualizacion),
      });
      onSaved();
    } catch (err) {
      console.error("Error actualizando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo actualizar el siniestro. Intente nuevamente"
      );
    }
    setLoading(false);
  };

  if (!open || !form) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-4xl relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-gray-100">
          Editar siniestro
        </h2>
        <form
          onSubmit={handleSubmit}
          className="space-y-6 max-h-[80vh] overflow-y-auto pr-2"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                ID siniestro
              </label>
              <input
                type="text"
                value={form.siniestroId}
                className="form-input w-full bg-gray-100"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Póliza ID *
              </label>
              <input
                type="number"
                name="polizaId"
                value={form.polizaId}
                onChange={handleChange}
                className="form-input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Número compañía
              </label>
              <input
                type="text"
                name="numeroCompania"
                value={form.numeroCompania}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Número broker
              </label>
              <input
                type="text"
                name="numeroBroker"
                value={form.numeroBroker}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo de siniestro *
              </label>
              <select
                name="siniestroTipoId"
                value={form.siniestroTipoId}
                onChange={handleChange}
                className="form-select w-full"
                required
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.tipos.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Causa del siniestro
              </label>
              <select
                name="causaSiniestroId"
                value={form.causaSiniestroId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.causas.map((causa) => (
                  <option key={causa.id} value={causa.id}>
                    {causa.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estado *
              </label>
              <select
                name="siniestroEstadoId"
                value={form.siniestroEstadoId}
                onChange={handleChange}
                className="form-select w-full"
                required
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.estados.map((estado) => (
                  <option key={estado.id} value={estado.id}>
                    {estado.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha de ocurrencia *
              </label>
              <input
                type="date"
                name="fechaOcurrencia"
                value={form.fechaOcurrencia}
                onChange={handleChange}
                className="form-input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha aviso
              </label>
              <input
                type="date"
                name="fechaAviso"
                value={form.fechaAviso}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha apertura
              </label>
              <input
                type="date"
                name="fechaApertura"
                value={form.fechaApertura}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha cierre
              </label>
              <input
                type="date"
                name="fechaCierre"
                value={form.fechaCierre}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Moneda</label>
              <select
                name="monedaId"
                value={form.monedaId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.monedas.map((moneda) => (
                  <option key={moneda.id} value={moneda.id}>
                    {moneda.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Monto deducible
              </label>
              <input
                type="number"
                step="0.01"
                name="montoDeducible"
                value={form.montoDeducible}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo deducible
              </label>
              <select
                name="tipoDeducibleId"
                value={form.tipoDeducibleId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.deducibles.map((deducible) => (
                  <option key={deducible.id} value={deducible.id}>
                    {deducible.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                % deducible
              </label>
              <input
                type="number"
                step="0.01"
                name="porcentajeDeducible"
                value={form.porcentajeDeducible}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Latitud
              </label>
              <input
                type="number"
                step="0.000001"
                name="latitud"
                value={form.latitud}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Longitud
              </label>
              <input
                type="number"
                step="0.000001"
                name="longitud"
                value={form.longitud}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Responsable (ID)
              </label>
              <input
                type="number"
                name="responsableId"
                value={form.responsableId}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prioridad</label>
              <select
                name="prioridad"
                value={form.prioridad}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                <option value="Baja">Baja</option>
                <option value="Media">Media</option>
                <option value="Alta">Alta</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha registro *
              </label>
              <input
                type="date"
                name="fechaRegistro"
                value={form.fechaRegistro}
                onChange={handleChange}
                className="form-input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha actualización
              </label>
              <input
                type="date"
                name="fechaActualizacion"
                value={form.fechaActualizacion}
                onChange={handleChange}
                className="form-input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Descripción de los hechos *
            </label>
            <textarea
              name="descripcionHechos"
              value={form.descripcionHechos}
              onChange={handleChange}
              className="form-textarea w-full"
              rows={3}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Dirección del siniestro *
            </label>
            <textarea
              name="direccionSiniestro"
              value={form.direccionSiniestro}
              onChange={handleChange}
              className="form-textarea w-full"
              rows={2}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="ajustadorExterno"
                checked={form.ajustadorExterno}
                onChange={handleChange}
              />
              Ajustador externo
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="flagPosibleFraude"
                checked={form.flagPosibleFraude}
                onChange={handleChange}
              />
              Posible fraude
            </label>
          </div>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
