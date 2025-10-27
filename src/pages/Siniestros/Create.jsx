import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import AsyncSelect from "react-select/async";
import ApiService from "../../services/api";
import {
  extractItems,
  normalizeCatalog,
  toNumberOrNull,
  toDecimalOrNull,
  toDateTimeValue,
} from "./utils";

const buildInitialForm = () => {
  return {
    polizaId: "",
    companiaId: "",
    numeroBroker: "",
    clienteId: "",
    siniestroTipoId: "",
    causaSiniestroId: "",
    siniestroEstadoId: "",
    fechaOcurrencia: "",
    fechaAviso: "",
    fechaApertura: "",
    monedaId: "",
    montoDeducible: "",
    tipoDeducibleId: "",
    porcentajeDeducible: "",
    descripcionHechos: "",
    direccionSiniestro: "",
    latitud: "",
    longitud: "",
    responsableId: "",
    ajustadorExterno: false,
    prioridad: "",
    flagPosibleFraude: false,
    placa: "",
  };
};

export default function CreateSiniestroModal({ open, onClose, onSaved }) {
  const [form, setForm] = useState(buildInitialForm);
  const [catalogos, setCatalogos] = useState({
    estados: [],
    tipos: [],
    causas: [],
    deducibles: [],
    monedas: [],
    companias: [],
  });
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [polizaSeleccionada, setPolizaSeleccionada] = useState(null);
  const [aseguradoSeleccionado, setAseguradoSeleccionado] = useState(null);

  useEffect(() => {
    if (!open) return;
    setForm(buildInitialForm());
    setError("");
    setPolizaSeleccionada(null);
    setAseguradoSeleccionado(null);
    cargarCatalogos();
  }, [open]);

  const cargarCatalogos = async () => {
    setCatalogLoading(true);
    try {
      const [
        resEstados,
        resTipos,
        resCausas,
        resDeducibles,
        resMonedas,
        resCompanias,
      ] =
        await Promise.all([
          ApiService.get("/SiniestroCatalogo/Estados", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/Tipos", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/Causas", { pageSize: 200 }),
          ApiService.get("/SiniestroCatalogo/TiposDeducible", {
            pageSize: 200,
          }),
          ApiService.get("/Moneda/Obtener"),
          ApiService.get("/Compania/Obtener"),
        ]);
      const companiasItems = extractItems(resCompanias);
      const companias = companiasItems
        .map((item) => {
          const id =
            item?.id ??
            item?.companiaId ??
            item?.CompaniaId ??
            item?.idCompania ??
            item?.IdCompania;
          if (id === undefined || id === null) return null;
          const nombre =
            item?.razonSocial ??
            item?.RazonSocial ??
            item?.companiaNombre ??
            item?.CompaniaNombre ??
            item?.nombre ??
            item?.Nombre ??
            `ID ${id}`;
          return { id, nombre };
        })
        .filter(Boolean);

      setCatalogos({
        estados: normalizeCatalog(extractItems(resEstados)),
        tipos: normalizeCatalog(extractItems(resTipos)),
        causas: normalizeCatalog(extractItems(resCausas)),
        deducibles: normalizeCatalog(extractItems(resDeducibles)),
        monedas: normalizeCatalog(extractItems(resMonedas)),
        companias,
      });
    } catch (err) {
      console.error("Error cargando catálogos", err);
      setCatalogos({
        estados: [],
        tipos: [],
        causas: [],
        deducibles: [],
        monedas: [],
        companias: [],
      });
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

    if (
      !form.polizaId ||
      !form.siniestroTipoId ||
      !form.siniestroEstadoId ||
      !form.companiaId ||
      !form.clienteId
    ) {
      setError("Complete los campos obligatorios marcados con *");
      return;
    }
    if (!form.fechaOcurrencia || !form.descripcionHechos || !form.direccionSiniestro) {
      setError("Debe indicar fecha de ocurrencia, descripción y dirección del siniestro");
      return;
    }

    setLoading(true);
    try {
      await ApiService.post("/Siniestro/Crear", {
        PolizaId: Number(form.polizaId),
        NumeroBroker: form.numeroBroker || null,
        CompaniaId: toNumberOrNull(form.companiaId),
        ClienteId: toNumberOrNull(form.clienteId),
        SiniestroTipoId: Number(form.siniestroTipoId),
        CausaSiniestroId: toNumberOrNull(form.causaSiniestroId),
        SiniestroEstadoId: Number(form.siniestroEstadoId),
        FechaOcurrencia: toDateTimeValue(form.fechaOcurrencia),
        FechaAviso: toDateTimeValue(form.fechaAviso),
        FechaApertura: toDateTimeValue(form.fechaApertura),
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
        Placa: form.placa?.trim() || null,
      });
      onSaved();
      onClose();
    } catch (err) {
      console.error("Error guardando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el siniestro. Intente nuevamente"
      );
    }
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-4xl relative">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-gray-100">
          Registrar siniestro
        </h2>
        <form
          onSubmit={handleSubmit}
          className="space-y-6 max-h-[80vh] overflow-y-auto pr-2"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Póliza *</label>
              <AsyncSelect
                cacheOptions
                defaultOptions={false}
                loadOptions={async (inputValue, callback) => {
                  if (!inputValue || inputValue.length < 3) {
                    callback([]);
                    return;
                  }
                  try {
                    const res = await ApiService.get("/Poliza/Buscar", {
                      numero: inputValue,
                    });
                    const options = (res.data || []).map((p) => ({
                      value: String(p.id ?? p.PolizaId ?? ""),
                      label: p.numero ?? p.Numero ?? "",
                    }));
                    callback(options);
                  } catch {
                    callback([]);
                  }
                }}
                value={polizaSeleccionada}
                onChange={(option) => {
                  setPolizaSeleccionada(option);
                  setForm((prev) => ({
                    ...prev,
                    polizaId: option ? option.value : "",
                  }));
                }}
                isClearable
                placeholder="Buscar póliza..."
                noOptionsMessage={() => "No hay pólizas"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Asegurado *</label>
              <AsyncSelect
                cacheOptions
                defaultOptions={false}
                loadOptions={async (inputValue, callback) => {
                  if (!inputValue || inputValue.length < 4) {
                    callback([]);
                    return;
                  }
                  try {
                    const res = await ApiService.get("/Cliente", {
                      page: 1,
                      pageSize: 10,
                      search: inputValue,
                    });
                    const data = res?.data ?? [];
                    const items = Array.isArray(data?.items) ? data.items : data;
                    const options = (items || []).map((cliente) => ({
                      value: String(
                        cliente?.clienteId ?? cliente?.ClienteId ?? cliente?.id ?? cliente?.Id ?? ""
                      ),
                      label: `${
                        cliente?.razonSocial ?? cliente?.RazonSocial ?? cliente?.nombre ?? cliente?.Nombre ?? "Sin nombre"
                      } - ${cliente?.numeroDocumento ?? cliente?.NumeroDocumento ?? "Sin documento"}`,
                    }));
                    callback(options);
                  } catch {
                    callback([]);
                  }
                }}
                value={aseguradoSeleccionado}
                onChange={(option) => {
                  setAseguradoSeleccionado(option);
                  setForm((prev) => ({
                    ...prev,
                    clienteId: option ? option.value : "",
                  }));
                }}
                isClearable
                placeholder="Buscar asegurado..."
                noOptionsMessage={() => "No hay clientes"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Compañía *</label>
              <select
                name="companiaId"
                value={form.companiaId}
                onChange={(event) => {
                  const { value } = event.target;
                  setForm((prev) => ({
                    ...prev,
                    companiaId: value,
                  }));
                }}
                className="form-select w-full"
                required
              >
                <option value="">
                  {catalogLoading ? "Cargando..." : "Seleccione"}
                </option>
                {catalogos.companias.map((compania) => (
                  <option key={compania.id} value={compania.id}>
                    {compania.nombre}
                  </option>
                ))}
              </select>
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
                placeholder="Referencia interna"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Placa de la unidad</label>
              <input
                type="text"
                name="placa"
                value={form.placa}
                onChange={handleChange}
                className="form-input w-full"
                placeholder="Placa vinculada al siniestro"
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
              placeholder="Describe lo ocurrido"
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
              placeholder="Ubicación del siniestro"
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
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
