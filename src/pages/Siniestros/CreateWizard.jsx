import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import {
  extractItems,
  toDateTimeValue,
  toDecimalOrNull,
  toNumberOrNull,
} from "./utils";
import { buildInitialForm, getPolizaDisplayValue } from "./createHelpers";

const StepIndicator = ({ currentStep }) => {
  const steps = [
    { id: 1, label: "Datos generales" },
    { id: 2, label: "Detalles del siniestro" },
  ];

  return (
    <div className="mb-6 flex items-center gap-4">
      {steps.map((step, index) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-[#1e8b9c] text-[#1e8b9c]"
                    : isCompleted
                    ? "border-[#1e8b9c] bg-[#1e8b9c] text-white"
                    : "border-slate-300 text-slate-500"
                }`}
              >
                {isCompleted ? <CheckCircleIcon className="h-5 w-5" /> : step.id}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive
                    ? "text-[#1e8b9c]"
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

const toDateOnly = (value) => {
  const iso = toDateTimeValue(value);
  return iso ? iso.substring(0, 10) : null;
};

const toTimeValue = (value) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  if (/^\d{2}:\d{2}$/.test(trimmed)) {
    return `${trimmed}:00`;
  }
  return trimmed;
};

const buildVehiculoLabel = (vehiculo) => {
  const placa = getPolizaDisplayValue(vehiculo, ["placa", "Placa"]);
  const detalles = [
    getPolizaDisplayValue(vehiculo, ["marca", "Marca"]),
    getPolizaDisplayValue(vehiculo, ["modelo", "Modelo"]),
    getPolizaDisplayValue(vehiculo, ["anio", "Anio", "anioFabricacion", "AnioFabricacion"]),
  ]
    .filter(Boolean)
    .join(" - ");
  if (placa && detalles) {
    return `${placa} | ${detalles}`;
  }
  return placa || detalles || "";
};

export default function CreateSiniestroWizard({ poliza, onCancel, onSaved }) {
  const [form, setForm] = useState(buildInitialForm);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculosLoading, setVehiculosLoading] = useState(false);
  const [placaOptions, setPlacaOptions] = useState([]);
  const [placaQuery, setPlacaQuery] = useState("");
  const [placaLoading, setPlacaLoading] = useState(false);
  const [ejecutivos, setEjecutivos] = useState([]);
  const [ejecutivosLoading, setEjecutivosLoading] = useState(false);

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

  useEffect(() => {
    let isMounted = true;
    const loadEjecutivos = async () => {
      setEjecutivosLoading(true);
      try {
        const { data } = await ApiService.get(
          "/Trabajador/ObtenerComerciales"
        );
        if (!isMounted) return;
        setEjecutivos(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando ejecutivos", err);
        setEjecutivos([]);
      }
      if (isMounted) {
        setEjecutivosLoading(false);
      }
    };

    loadEjecutivos();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!poliza) return;
    const polizaId = getPolizaDisplayValue(poliza, [
      "id",
      "Id",
      "polizaId",
      "PolizaId",
    ]);
    const numeroPoliza =
      getPolizaDisplayValue(poliza, [
        "numero",
        "Numero",
        "numeroPoliza",
        "NumeroPoliza",
      ]) || "";
    const contratante =
      getPolizaDisplayValue(poliza, [
        "cliente",
        "Cliente",
        "tomador",
        "Tomador",
        "contratante",
        "Contratante",
      ]) || "";
    const emision = getPolizaDisplayValue(poliza, [
      "fechaEmision",
      "FechaEmision",
      "emision",
      "Emision",
    ]);
    const ejecutivoId = getPolizaDisplayValue(poliza, [
      "trabajadorId",
      "TrabajadorId",
      "ejecutivoId",
      "EjecutivoId",
    ]);

    setForm({
      ...buildInitialForm(),
      polizaId: polizaId ? String(polizaId) : "",
      polizaNumero: numeroPoliza,
      contratanteNombre: contratante,
      ramo: polizaRamo || "",
      emision: emision ? String(emision).substring(0, 10) : "",
      ejecutivoId: ejecutivoId ? String(ejecutivoId) : "",
    });
    setCurrentStep(1);
    setError("");
    setPlacaQuery("");
  }, [poliza, polizaRamo]);

  const polizaEjecutivoId = useMemo(() => {
    if (!poliza) return "";
    const value = getPolizaDisplayValue(poliza, [
      "trabajadorId",
      "TrabajadorId",
      "ejecutivoId",
      "EjecutivoId",
    ]);
    return value !== "" && value != null ? String(value) : "";
  }, [poliza]);

  const ejecutivoOptions = useMemo(() => {
    const normalized = (Array.isArray(ejecutivos) ? ejecutivos : [])
      .map((ej) => {
        const id =
          ej?.id ??
          ej?.trabajadorId ??
          ej?.idTrabajador ??
          ej?.Id ??
          ej?.value ??
          ej?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          ej?.nombre ??
          ej?.nombreCompleto ??
          ej?.descripcion ??
          ej?.ejecutivo ??
          ej?.label ??
          ej?.razonSocial ??
          ej?.razon_social ??
          ej?.fullName ??
          ej?.full_name ??
          ej?.nombreTrabajador ??
          ej?.Nombre ??
          ej?.NombreCompleto ??
          ej?.texto ??
          ej?.NombreEjecutivo;
        return { id: String(id), nombre: nombre || String(id) };
      })
      .filter(Boolean);

    if (!polizaEjecutivoId) {
      return normalized;
    }

    const exists = normalized.some((ej) => ej.id === polizaEjecutivoId);
    if (exists) {
      return normalized;
    }

    const polizaEjecutivoNombre =
      getPolizaDisplayValue(poliza, [
        "ejecutivo",
        "Ejecutivo",
        "ejecutivoNombre",
        "EjecutivoNombre",
        "trabajadorNombre",
        "TrabajadorNombre",
      ]) || "Ejecutivo asignado";

    return [
      ...normalized,
      { id: polizaEjecutivoId, nombre: polizaEjecutivoNombre },
    ];
  }, [ejecutivos, poliza, polizaEjecutivoId]);

  useEffect(() => {
    if (!poliza) {
      setVehiculos([]);
      setPlacaOptions([]);
      return;
    }
    const polizaIdNumber = Number(
      getPolizaDisplayValue(poliza, ["id", "Id", "polizaId", "PolizaId"])
    );
    if (!polizaIdNumber) {
      setVehiculos([]);
      setPlacaOptions([]);
      return;
    }

    const loadVehiculos = async () => {
      setVehiculosLoading(true);
      try {
        const res = await ApiService.get("/ExtractoVehiculoItem", {
          polizaId: polizaIdNumber,
          page: 1,
          pageSize: 200,
        });
        const items = extractItems(res);
        setVehiculos(items);
        setPlacaOptions(items);
      } catch (err) {
        console.error("Error cargando vehículos", err);
        setVehiculos([]);
        setPlacaOptions([]);
      }
      setVehiculosLoading(false);
    };

    loadVehiculos();
  }, [poliza]);

  useEffect(() => {
    if (!poliza) return;
    const polizaIdNumber = Number(
      getPolizaDisplayValue(poliza, ["id", "Id", "polizaId", "PolizaId"])
    );
    if (!polizaIdNumber) return;
    const query = placaQuery.trim();
    if (!query) {
      setPlacaOptions(vehiculos);
      setPlacaLoading(false);
      return;
    }
    let cancelled = false;
    setPlacaLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const res = await ApiService.get("/ExtractoVehiculoItem", {
          polizaId: polizaIdNumber,
          placa: query,
          page: 1,
          pageSize: 15,
        });
        if (cancelled) return;
        const items = extractItems(res);
        setPlacaOptions(items.length ? items : vehiculos);
      } catch (err) {
        if (!cancelled) {
          console.error("Error buscando placas", err);
          setPlacaOptions(vehiculos);
        }
      }
      if (!cancelled) {
        setPlacaLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      setPlacaLoading(false);
    };
  }, [placaQuery, poliza, vehiculos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlacaChange = (value) => {
    setForm((prev) => ({
      ...prev,
      vehiculoPlaca: value,
    }));
    setPlacaQuery(value);
  };

  const validateStepOne = () => {
    if (!form.polizaId) {
      return "Debe seleccionar una póliza válida";
    }
    if (!form.nroSiniestroCompania) {
      return "Ingrese el número de siniestro de la compañía";
    }
    if (!form.fechaSiniestro) {
      return "Indique la fecha del siniestro";
    }
    if (!form.horaSiniestro) {
      return "Indique la hora del siniestro";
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

    if (!form.localidad || !form.lugarSiniestro) {
      setError("Debe indicar la localidad y lugar del siniestro");
      return;
    }

    setLoading(true);
    try {
      await ApiService.post("/Siniestro/Crear", {
        PolizaId: Number(form.polizaId),
        NroSec: form.nroSec || null,
        Emision: toDateOnly(form.emision),
        Creador: form.creador || null,
        EjecutivoId: toNumberOrNull(form.ejecutivoId),
        NroSiniestroCompania: form.nroSiniestroCompania || null,
        ContratanteNombre: form.contratanteNombre || null,
        NumeroDeclaracion: toNumberOrNull(form.numeroDeclaracion),
        DeclaraBrokerFecha: toDateOnly(form.declaraBrokerFecha),
        EmailContacto: form.emailContacto || null,
        Celular1: form.celular1 || null,
        Celular2: form.celular2 || null,
        Telefono: form.telefono || null,
        FechaReporte: toDateOnly(form.fechaReporte),
        HoraReporte: toTimeValue(form.horaReporte),
        FechaSiniestro: toDateOnly(form.fechaSiniestro),
        HoraSiniestro: toTimeValue(form.horaSiniestro),
        Localidad: form.localidad || null,
        LugarSiniestro: form.lugarSiniestro || null,
        VehiculoPlaca: form.vehiculoPlaca || null,
        Ramo: form.ramo || null,
        EjecutivoCia: form.ejecutivoCia || null,
        CausalId: toNumberOrNull(form.causalId),
        ComisariaId: toNumberOrNull(form.comisariaId),
        NroDenuncia: form.nroDenuncia || null,
        AjustadorId: toNumberOrNull(form.ajustadorId),
        AjustadorEmail: form.ajustadorEmail || null,
        AjustadorTelefono: form.ajustadorTelefono || null,
        TallerId: toNumberOrNull(form.tallerId),
        ImporteSiniestro: toDecimalOrNull(form.importeSiniestro),
        DeducibleMonto: toDecimalOrNull(form.deducibleMonto),
        DeducibleDescripcion: form.deducibleDescripcion || null,
        SituacionId: toNumberOrNull(form.situacionId),
        SituacionEventoId: toNumberOrNull(form.situacionEventoId),
        SituacionTextoBusq: form.situacionTextoBusq || null,
        Observaciones: form.observaciones || null,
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
            <p className="text-sm uppercase tracking-wide text-[#1e8b9c]">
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
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166b79]"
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
            className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-[#1e8b9c] transition hover:text-[#166b79]"
            onClick={onCancel}
          >
            <ArrowLeftIcon className="h-4 w-4" /> Volver a siniestros
          </button>
          <p className="text-sm uppercase tracking-wide text-[#1e8b9c]">
            Registro de siniestro
          </p>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
            Nuevo siniestro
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
          <SummaryItem label="Contratante" value={form.contratanteNombre} />
          <SummaryItem label="Ramo" value={polizaRamo} />
          <SummaryItem
            label="Emisión"
            value={form.emision ? form.emision : "-"}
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
                Información general
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número de siniestro compañía *
                  </label>
                  <input
                    type="text"
                    name="nroSiniestroCompania"
                    value={form.nroSiniestroCompania}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número entregado por la compañía"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número secuencial
                  </label>
                  <input
                    type="text"
                    name="nroSec"
                    value={form.nroSec}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el correlativo interno"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de emisión
                  </label>
                  <input
                    type="date"
                    name="emision"
                    value={form.emision}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número de declaración
                  </label>
                  <input
                    type="number"
                    name="numeroDeclaracion"
                    value={form.numeroDeclaracion}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de declaración"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha declaración broker
                  </label>
                  <input
                    type="date"
                    name="declaraBrokerFecha"
                    value={form.declaraBrokerFecha}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de reporte
                  </label>
                  <input
                    type="date"
                    name="fechaReporte"
                    value={form.fechaReporte}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Hora de reporte
                  </label>
                  <input
                    type="time"
                    name="horaReporte"
                    value={form.horaReporte}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha del siniestro *
                  </label>
                  <input
                    type="date"
                    name="fechaSiniestro"
                    value={form.fechaSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Hora del siniestro *
                  </label>
                  <input
                    type="time"
                    name="horaSiniestro"
                    value={form.horaSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Responsables y contacto
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Creador
                  </label>
                  <input
                    type="text"
                    name="creador"
                    value={form.creador}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Nombre del registrador"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Ejecutivo interno
                  </label>
                  <select
                    name="ejecutivoId"
                    value={form.ejecutivoId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={ejecutivosLoading && !ejecutivoOptions.length}
                  >
                    <option value="">
                      {ejecutivosLoading
                        ? "Cargando ejecutivos..."
                        : "Seleccione un ejecutivo"}
                    </option>
                    {ejecutivoOptions.map((ej) => (
                      <option key={ej.id} value={ej.id}>
                        {ej.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Email de contacto
                  </label>
                  <input
                    type="email"
                    name="emailContacto"
                    value={form.emailContacto}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="correo@dominio.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Celular 1
                  </label>
                  <input
                    type="text"
                    name="celular1"
                    value={form.celular1}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de contacto"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Celular 2
                  </label>
                  <input
                    type="text"
                    name="celular2"
                    value={form.celular2}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Detalles del siniestro
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Localidad *
                  </label>
                  <input
                    type="text"
                    name="localidad"
                    value={form.localidad}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese la localidad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Lugar del siniestro *
                  </label>
                  <input
                    type="text"
                    name="lugarSiniestro"
                    value={form.lugarSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Dirección o punto de referencia"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Placa del vehículo
                  </label>
                  <input
                    type="text"
                    name="vehiculoPlaca"
                    value={form.vehiculoPlaca}
                    onChange={(e) => handlePlacaChange(e.target.value)}
                    list="placa-suggestions"
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese la placa"
                    autoComplete="off"
                  />
                  <datalist id="placa-suggestions">
                    {placaOptions.map((vehiculo) => {
                      const placa = getPolizaDisplayValue(vehiculo, [
                        "placa",
                        "Placa",
                      ]);
                      const label = buildVehiculoLabel(vehiculo);
                      if (!placa && !label) {
                        return null;
                      }
                      return (
                        <option key={`${placa || label}`} value={placa || label}>
                          {label}
                        </option>
                      );
                    })}
                  </datalist>
                  {(vehiculosLoading || placaLoading) && (
                    <p className="mt-1 text-xs text-slate-400">
                      {placaLoading ? "Buscando placas..." : "Cargando vehículos..."}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Ejecutivo compañía
                  </label>
                  <input
                    type="text"
                    name="ejecutivoCia"
                    value={form.ejecutivoCia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Causal (ID)
                  </label>
                  <input
                    type="number"
                    name="causalId"
                    value={form.causalId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Comisaría (ID)
                  </label>
                  <input
                    type="number"
                    name="comisariaId"
                    value={form.comisariaId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Número de denuncia
                  </label>
                  <input
                    type="text"
                    name="nroDenuncia"
                    value={form.nroDenuncia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Ajustador (ID)
                  </label>
                  <input
                    type="number"
                    name="ajustadorId"
                    value={form.ajustadorId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Email ajustador
                  </label>
                  <input
                    type="email"
                    name="ajustadorEmail"
                    value={form.ajustadorEmail}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Teléfono ajustador
                  </label>
                  <input
                    type="text"
                    name="ajustadorTelefono"
                    value={form.ajustadorTelefono}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Taller (ID)
                  </label>
                  <input
                    type="number"
                    name="tallerId"
                    value={form.tallerId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Importe siniestro
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="importeSiniestro"
                    value={form.importeSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Deducible (monto)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="deducibleMonto"
                    value={form.deducibleMonto}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Deducible (descripción)
                  </label>
                  <input
                    type="text"
                    name="deducibleDescripcion"
                    value={form.deducibleDescripcion}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Situación (ID)
                  </label>
                  <input
                    type="number"
                    name="situacionId"
                    value={form.situacionId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Situación evento (ID)
                  </label>
                  <input
                    type="number"
                    name="situacionEventoId"
                    value={form.situacionEventoId}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-600">
                    Búsqueda de situación
                  </label>
                  <input
                    type="text"
                    name="situacionTextoBusq"
                    value={form.situacionTextoBusq}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Observaciones
              </h3>
              <textarea
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                rows={4}
                className="form-textarea mt-1 w-full"
                placeholder="Registre comentarios adicionales sobre el siniestro"
              />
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
                className="rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166b79]"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="submit"
                className="rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166b79] disabled:opacity-60"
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
