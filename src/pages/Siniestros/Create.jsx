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

const buildInitialForm = () => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    polizaId: "",
    polizaNumero: "",
    numeroCompania: "",
    numeroBroker: "",
    siniestroTipoId: "",
    causaSiniestroId: "",
    siniestroEstadoId: "",
    fechaOcurrencia: "",
    fechaAviso: "",
    fechaApertura: "",
    vehiculoPlaca: "",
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
    fechaRegistro: today,
    fechaActualizacion: "",
  };
};

const getPolizaDisplayValue = (poliza, keyCandidates) => {
  for (const key of keyCandidates) {
    if (poliza?.[key] != null) return poliza[key];
  }
  return "";
};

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

export default function CreateSiniestroModal({ open, onClose, onSaved }) {
  const [stage, setStage] = useState("lookup");
  const [lookupValue, setLookupValue] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const [poliza, setPoliza] = useState(null);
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

  useEffect(() => {
    if (!open) return;
    resetState();
  }, [open]);

  useEffect(() => {
    if (stage === "wizard") {
      cargarCatalogos();
    }
  }, [stage]);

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
    if (stage !== "wizard" || !isVehicular) {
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
  }, [stage, isVehicular, poliza]);

  const resetState = () => {
    setStage("lookup");
    setLookupValue("");
    setLookupLoading(false);
    setLookupError("");
    setPoliza(null);
    setForm(buildInitialForm());
    setCurrentStep(1);
    setLoading(false);
    setError("");
    setVehiculos([]);
    setVehiculosLoading(false);
    setCatalogos({
      estados: [],
      tipos: [],
      causas: [],
      deducibles: [],
      monedas: [],
    });
    setCatalogLoading(false);
  };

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

  const handleLookupSubmit = async (e) => {
    e.preventDefault();
    if (!lookupValue.trim()) {
      setLookupError("Ingrese el número de póliza");
      return;
    }
    setLookupError("");
    setLookupLoading(true);
    try {
      const response = await ApiService.get("/Poliza/BuscarPolizaSiniestro", {
        numero: lookupValue.trim(),
      });
      const items = extractItems(response);
      let selected = null;

      if (items.length) {
        selected =
          items.find((item) => {
            const numero = getPolizaDisplayValue(item, [
              "numero",
              "Numero",
              "numeroPoliza",
              "NumeroPoliza",
            ]);
            return String(numero || "").trim() === lookupValue.trim();
          }) || items[0];
      } else if (response && typeof response === "object") {
        const candidate =
          response.data && typeof response.data === "object"
            ? response.data
            : response;
        if (candidate && !Array.isArray(candidate)) {
          selected = candidate;
        }
      }

      if (!selected) {
        setLookupError("No se encontró la póliza indicada");
        return;
      }

      const polizaId = getPolizaDisplayValue(selected, [
        "id",
        "Id",
        "polizaId",
        "PolizaId",
      ]);
      if (!polizaId) {
        setLookupError("La póliza encontrada no es válida");
        return;
      }

      setPoliza(selected);
      setForm((prev) => ({
        ...prev,
        polizaId: String(polizaId),
        polizaNumero:
          getPolizaDisplayValue(selected, [
            "numero",
            "Numero",
            "numeroPoliza",
            "NumeroPoliza",
          ]) || lookupValue.trim(),
        numeroCompania:
          getPolizaDisplayValue(selected, [
            "numeroCompania",
            "NumeroCompania",
          ]) || prev.numeroCompania,
        numeroBroker:
          getPolizaDisplayValue(selected, [
            "numeroBroker",
            "NumeroBroker",
          ]) || prev.numeroBroker,
      }));
      setStage("wizard");
    } catch (err) {
      console.error("Error buscando póliza", err);
      setLookupError(
        err?.response?.data?.message ||
          "No fue posible consultar la póliza. Intente nuevamente"
      );
    }
    setLookupLoading(false);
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
      onSaved();
      handleClose();
    } catch (err) {
      console.error("Error guardando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el siniestro. Intente nuevamente"
      );
    }
    setLoading(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  if (!open) {
    return null;
  }

  if (stage === "lookup") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
          <button
            className="absolute right-4 top-4 text-slate-400 transition hover:text-slate-600"
            onClick={handleClose}
            type="button"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
          <h2 className="mb-4 text-xl font-semibold text-slate-800 dark:text-slate-100">
            Nuevo siniestro
          </h2>
          <p className="mb-6 text-sm text-slate-500">
            Ingrese el número de póliza para continuar con el registro del siniestro.
          </p>
          <form onSubmit={handleLookupSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Número de póliza
              </label>
              <input
                type="text"
                value={lookupValue}
                onChange={(e) => setLookupValue(e.target.value)}
                className="form-input mt-1 w-full"
                placeholder="Ej. 123456"
              />
            </div>
            {lookupError && (
              <p className="text-sm text-rose-500">{lookupError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                onClick={handleClose}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                disabled={lookupLoading}
              >
                {lookupLoading ? "Verificando..." : "Verificar"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 p-6">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 md:p-10">
        <div className="flex items-center justify-between">
          <div>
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
            onClick={handleClose}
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

        <form onSubmit={handleSave} className="mt-6 flex-1">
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
                      type="datetime-local"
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
                      type="datetime-local"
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
              onClick={handleClose}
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
    </div>
  );
}
