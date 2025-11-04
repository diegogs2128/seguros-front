import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import {
  extractItems,
  normalizeCatalog,
  toDateTimeValue,
  toDecimalOrNull,
  toNumberOrNull,
} from "./utils";
import { buildInitialForm, getPolizaDisplayValue } from "./createHelpers";

const StepIndicator = ({ currentStep }) => {
  const steps = [
    { id: 1, label: "Datos del siniestro" },
    { id: 2, label: "Detalles adicionales" },
  ];

  return (
    <div className="flex items-center gap-4 mb-6">
      {steps.map((step, index) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-emerald-500 text-emerald-600"
                    : isCompleted
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-300 text-slate-500"
                }`}
              >
                {isCompleted ? <CheckCircleIcon className="h-5 w-5" /> : step.id}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive
                    ? "text-emerald-600"
                    : isCompleted
                    ? "text-slate-500"
                    : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {index !== steps.length - 1 && (
              <div className="h-px w-16 bg-slate-200" aria-hidden="true" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const SummaryItem = ({ label, value }) => (
  <div>
    <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
      {value || "-"}
    </p>
  </div>
);

export default function CreateSiniestroWizard({ poliza, onCancel, onSaved }) {
  const [form, setForm] = useState(buildInitialForm);
  const [catalogos, setCatalogos] = useState({
    estados: [],
    tipos: [],
    causas: [],
    deducibles: [],
    monedas: [],
  });
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculosLoading, setVehiculosLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const polizaRamo = useMemo(() => {
    if (!poliza) return "";
    return (
      getPolizaDisplayValue(poliza, [
        "ramoNombre",
        "ramo",
        "RamoNombre",
        "ramoDescripcion",
        "ramoPoliza",
      ]) || ""
    );
  }, [poliza]);

  const isVehicular = useMemo(() => {
    const ramo = String(polizaRamo || "").toLowerCase();
    const tipo = String(
      getPolizaDisplayValue(poliza, ["tipoPoliza", "TipoPoliza"])
    ).toLowerCase();
    return ramo.includes("veh") || tipo.includes("veh");
  }, [poliza, polizaRamo]);

  useEffect(() => {
    if (!poliza) return;
    const polizaId = getPolizaDisplayValue(poliza, [
      "id",
      "Id",
      "polizaId",
      "PolizaId",
    ]);

    setForm((prev) => ({
      ...buildInitialForm(),
      polizaId: polizaId ? String(polizaId) : "",
      polizaNumero:
        getPolizaDisplayValue(poliza, [
          "numero",
          "Numero",
          "numeroPoliza",
          "NumeroPoliza",
        ]) || prev.polizaNumero,
      numeroCompania:
        getPolizaDisplayValue(poliza, [
          "numeroCompania",
          "NumeroCompania",
        ]) || prev.numeroCompania,
      numeroBroker:
        getPolizaDisplayValue(poliza, [
          "numeroBroker",
          "NumeroBroker",
        ]) || prev.numeroBroker,
    }));
    setCurrentStep(1);
    setError("");
  }, [poliza]);

  useEffect(() => {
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
        setCatalogos({
          estados: [],
          tipos: [],
          causas: [],
          deducibles: [],
          monedas: [],
        });
      }
      setCatalogLoading(false);
    };

    cargarCatalogos();
  }, []);

  useEffect(() => {
    if (!isVehicular) {
      setVehiculos([]);
      setForm((prev) => ({ ...prev, vehiculoPlaca: "" }));
      return;
    }
    const polizaIdNumber = Number(
      getPolizaDisplayValue(poliza, ["id", "Id", "polizaId", "PolizaId"])
    );
    if (!polizaIdNumber) return;

    const loadVehiculos = async () => {
      setVehiculosLoading(true);
      try {
        const res = await ApiService.get("/ExtractoVehiculoItem", {
          polizaId: polizaIdNumber,
          page: 1,
          pageSize: 200,
        });
        setVehiculos(extractItems(res));
      } catch (err) {
        console.error("Error cargando vehículos", err);
        setVehiculos([]);
      }
      setVehiculosLoading(false);
    };

    loadVehiculos();
  }, [isVehicular, poliza]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateStepOne = () => {
    if (!form.polizaId) {
      return "Debe seleccionar una póliza válida";
    }
    if (!form.siniestroTipoId || !form.siniestroEstadoId) {
      return "Complete el tipo y estado del siniestro";
    }
    if (!form.fechaOcurrencia) {
      return "Indique la fecha de ocurrencia";
    }
    if (isVehicular && vehiculos.length > 0 && !form.vehiculoPlaca) {
      return "Seleccione la placa vinculada al siniestro";
    }
    return "";
  };

  const handleNext = () => {
    const validation = validateStepOne();
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    setCurrentStep(2);
  };

  const handleBack = () => {
    setError("");
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.descripcionHechos || !form.direccionSiniestro) {
      setError(
        "Debe indicar la descripción de los hechos y la dirección del siniestro"
      );
      return;
    }

    setLoading(true);
    try {
      await ApiService.post("/Siniestro/Crear", {
        PolizaId: Number(form.polizaId),
        NumeroCompania: form.numeroCompania || null,
        NumeroBroker: form.numeroBroker || null,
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
        FechaRegistro:
          toDateTimeValue(form.fechaRegistro) ?? new Date().toISOString(),
        FechaActualizacion: toDateTimeValue(form.fechaActualizacion),
      });
      onSaved?.();
    } catch (err) {
      console.error("Error guardando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el siniestro. Intente nuevamente"
      );
    }
    setLoading(false);
  };

  if (!poliza) {
    return (
      <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-emerald-600">
              Registro de siniestro
            </p>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
              Información de póliza no disponible
            </h2>
          </div>
          <button
            type="button"
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            onClick={onCancel}
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center text-center text-slate-500 dark:text-slate-300">
          <div>
            <p>No se pudo cargar la información de la póliza seleccionada.</p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              onClick={onCancel}
            >
              <ArrowLeftIcon className="h-5 w-5" /> Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <button
            type="button"
            className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
            onClick={onCancel}
          >
            <ArrowLeftIcon className="h-4 w-4" /> Volver a siniestros
          </button>
          <p className="text-sm uppercase tracking-wide text-emerald-600">
            Registro de siniestro
          </p>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
            {isVehicular ? "Siniestro vehicular" : "Nuevo siniestro"}
          </h2>
        </div>
        <button
          type="button"
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          onClick={onCancel}
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>

      <StepIndicator currentStep={currentStep} />

      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 md:p-6 dark:border-slate-700 dark:bg-slate-800/40">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryItem label="N° póliza" value={form.polizaNumero} />
          <SummaryItem
            label="Tomador"
            value={getPolizaDisplayValue(poliza, [
              "cliente",
              "Cliente",
              "tomador",
              "Tomador",
              "contratante",
              "Contratante",
            ])}
          />
          <SummaryItem label="Ramo" value={polizaRamo} />
          <SummaryItem
            label="Vigencia"
            value={(() => {
              const inicio = getPolizaDisplayValue(poliza, [
                "fechaInicioVigencia",
                "inicioVigencia",
                "InicioVigencia",
              ]);
              const fin = getPolizaDisplayValue(poliza, [
                "fechaFinVigencia",
                "finVigencia",
                "FinVigencia",
              ]);
              if (!inicio && !fin) return "-";
              return `${String(inicio || "-").substring(0, 10)} al ${String(
                fin || "-"
              ).substring(0, 10)}`;
            })()}
          />
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-6 flex-1 overflow-y-auto">
        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        {currentStep === 1 && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Datos principales
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número compañía
                  </label>
                  <input
                    type="text"
                    name="numeroCompania"
                    value={form.numeroCompania}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de referencia"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número broker
                  </label>
                  <input
                    type="text"
                    name="numeroBroker"
                    value={form.numeroBroker}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de referencia"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Tipo de siniestro *
                  </label>
                  <select
                    name="siniestroTipoId"
                    value={form.siniestroTipoId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={catalogLoading}
                  >
                    <option value="">Seleccione</option>
                    {catalogos.tipos.map((tipo) => (
                      <option key={tipo.value} value={tipo.value}>
                        {tipo.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Estado *
                  </label>
                  <select
                    name="siniestroEstadoId"
                    value={form.siniestroEstadoId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={catalogLoading}
                  >
                    <option value="">Seleccione</option>
                    {catalogos.estados.map((estado) => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Causa
                  </label>
                  <select
                    name="causaSiniestroId"
                    value={form.causaSiniestroId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={catalogLoading}
                  >
                    <option value="">Seleccione</option>
                    {catalogos.causas.map((causa) => (
                      <option key={causa.value} value={causa.value}>
                        {causa.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de ocurrencia *
                  </label>
                  <input
                    type="date"
                    name="fechaOcurrencia"
                    value={form.fechaOcurrencia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de aviso
                  </label>
                  <input
                    type="date"
                    name="fechaAviso"
                    value={form.fechaAviso}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de apertura
                  </label>
                  <input
                    type="date"
                    name="fechaApertura"
                    value={form.fechaApertura}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>

            {isVehicular && (
              <section>
                <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                  Datos vehiculares
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">
                      Placa vinculada
                    </label>
                    <select
                      name="vehiculoPlaca"
                      value={form.vehiculoPlaca}
                      onChange={handleChange}
                      className="form-select mt-1 w-full"
                      disabled={vehiculosLoading}
                    >
                      <option value="">
                        {vehiculosLoading
                          ? "Cargando vehículos..."
                          : "Seleccione una placa"}
                      </option>
                      {vehiculos.map((vehiculo) => {
                        const placa = getPolizaDisplayValue(vehiculo, [
                          "placa",
                          "Placa",
                        ]);
                        const descripcion = [
                          getPolizaDisplayValue(vehiculo, ["marca", "Marca"]),
                          getPolizaDisplayValue(vehiculo, ["modelo", "Modelo"]),
                        ]
                          .filter(Boolean)
                          .join(" - ");
                        return (
                          <option key={placa || descripcion} value={placa}>
                            {placa || "Sin placa"}
                            {descripcion ? ` | ${descripcion}` : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Información financiera
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Moneda
                  </label>
                  <select
                    name="monedaId"
                    value={form.monedaId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={catalogLoading}
                  >
                    <option value="">Seleccione</option>
                    {catalogos.monedas.map((moneda) => (
                      <option key={moneda.value} value={moneda.value}>
                        {moneda.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Monto deducible
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="montoDeducible"
                    value={form.montoDeducible}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Tipo deducible
                  </label>
                  <select
                    name="tipoDeducibleId"
                    value={form.tipoDeducibleId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={catalogLoading}
                  >
                    <option value="">Seleccione</option>
                    {catalogos.deducibles.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    % deducible
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="porcentajeDeducible"
                    value={form.porcentajeDeducible}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Descripción del siniestro
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Descripción de los hechos *
                  </label>
                  <textarea
                    name="descripcionHechos"
                    value={form.descripcionHechos}
                    onChange={handleChange}
                    rows={4}
                    className="form-textarea mt-1 w-full"
                    placeholder="Detalle lo sucedido"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Dirección del siniestro *
                  </label>
                  <input
                    type="text"
                    name="direccionSiniestro"
                    value={form.direccionSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese la dirección"
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Seguimiento
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Latitud
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    name="latitud"
                    value={form.latitud}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Longitud
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    name="longitud"
                    value={form.longitud}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Responsable interno
                  </label>
                  <input
                    type="number"
                    name="responsableId"
                    value={form.responsableId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="ID del responsable"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="ajustadorExterno"
                    type="checkbox"
                    name="ajustadorExterno"
                    checked={form.ajustadorExterno}
                    onChange={handleChange}
                    className="form-checkbox"
                  />
                  <label
                    htmlFor="ajustadorExterno"
                    className="text-sm font-medium text-slate-600"
                  >
                    Ajustador externo
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Prioridad
                  </label>
                  <input
                    type="text"
                    name="prioridad"
                    value={form.prioridad}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="flagPosibleFraude"
                    type="checkbox"
                    name="flagPosibleFraude"
                    checked={form.flagPosibleFraude}
                    onChange={handleChange}
                    className="form-checkbox"
                  />
                  <label
                    htmlFor="flagPosibleFraude"
                    className="text-sm font-medium text-slate-600"
                  >
                    Posible fraude
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de registro
                  </label>
                  <input
                    type="date"
                    name="fechaRegistro"
                    value={form.fechaRegistro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de actualización
                  </label>
                  <input
                    type="datetime-local"
                    name="fechaActualizacion"
                    value={form.fechaActualizacion}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-700"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Volver a la lista
          </button>
          <div className="flex gap-2">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Anterior
              </button>
            )}
            {currentStep === 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                disabled={loading}
              >
                {loading ? "Guardando..." : "Guardar"}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
