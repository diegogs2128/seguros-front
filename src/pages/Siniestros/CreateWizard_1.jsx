import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  PaperClipIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import {
  extractItems,
  toDateTimeValue,
  toDecimalOrNull,
  toNumberOrNull,
} from "./utils";
import {
  buildInitialForm,
  buildPersonaTrail,
  buildSiniestroPayload,
  getPolizaDisplayValue,
  getSiniestroSectionOrder,
} from "./createHelpers";
import {
  descripcionError,
  mapearErroresBackend,
  primerPasoConError,
  validarSiniestro,
} from "./siniestroValidation";
import { ErrorSummary } from "./components/forms/FieldFeedback";

import { VehicularUnidadCreateModal } from "../Polizas/Extractos/VehicularUnidades";
import CreateCausalModal from "./Causales/Create";
import CreateTallerModal from "./Talleres/Create";

//Componentes
import TransportesDetailsSection from "./components/forms/TransportesDetailsSection";
import SiniestroDetalles from "./components/forms/SiniestroDetalles";

import PageHeader from "./components/PageHeader";
import InformacionGeneral from "./components/forms/InformacionGeneral"
import ResponsablesContacto from "./components/forms/ResponsablesContacto"
import DetallesReparacion from "./components/forms/DetallesReparacion"
import DocumentosSiniestroSection from "./components/forms/DocumentosSiniestroSection";
import ListaDocumentosSection from "./components/forms/ListaDocumentosSection";
import BitacoraMovimientosSection from "./components/forms/BitacoraMovimientosSection";
import EstadoSiniestroSection from "./components/forms/EstadoSiniestroSection";
import ObservacionesSection from "./components/forms/ObservacionesSection";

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

const personaTabs = [
  { key: "conductor", label: "Conductor", multiple: false, rolId: 1 },
  { key: "copiloto", label: "Copiloto", multiple: false, rolId: 2 },
  { key: "lesionados", label: "Lesionados", multiple: true, rolId: 3 },
  { key: "terceros", label: "Terceros", multiple: true, rolId: 4 },
];

const buildEmptyPersona = () => ({
  // Personas involucradas
  nombreCompleto: "",
  documentoIdentidad: "",
  fechaNacimiento: "",
  licenciaConducir: "",
  categoria: "",
  celular: "",  
  diagnostico: "",
  centroMedico: "",
  placa: "",
  companiaId: "",
});

const buildInitialPersonas = () => ({
  conductor: buildEmptyPersona(),
  copiloto: buildEmptyPersona(),
  lesionados: [buildEmptyPersona()],
  terceros: [buildEmptyPersona()],
});

const normalizePersona = (persona) => ({
  ...buildEmptyPersona(),
  ...(persona || {}),
});

const normalizePersonaArray = (value) => {
  if (Array.isArray(value) && value.length > 0) {
    return value.map((item) => normalizePersona(item));
  }
  if (value && typeof value === "object") {
    return [normalizePersona(value)];
  }
  return [buildEmptyPersona()];
};

const normalizePersonas = (value) => {
  if (!value || typeof value !== "object") return buildInitialPersonas();
  return {
    conductor: normalizePersona(value.conductor || value.Conductor),
    copiloto: normalizePersona(value.copiloto || value.Copiloto),
    lesionados: normalizePersonaArray(
      value.lesionados || value.Lesionados || value.lesionado
    ),
    terceros: normalizePersonaArray(value.terceros || value.Terceros),
  };
};

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** Mensaje de error de un campo de persona. */
const PersonaFieldError = ({ mensaje }) =>
  mensaje ? (
    <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
      {mensaje}
    </p>
  ) : null;

const personaInputClass = (mensaje) =>
  mensaje
    ? "form-input mt-1 w-full !border-rose-400 !ring-1 !ring-rose-300"
    : "form-input mt-1 w-full";

const PersonaTabs = ({
  personas,
  onPersonaChange,
  onPersonaAdd,
  onPersonaRemove,
  companiasOptions = [],
  companiasLoading = false,
  errors = {},
  focusTarget = null,
}) => {
  const [activeTab, setActiveTab] = useState(personaTabs[0].key);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!personas[activeTab]) {
      setActiveTab(personaTabs[0].key);
    }
    if (Array.isArray(personas[activeTab]) && activeIndex >= personas[activeTab].length) {
      setActiveIndex(0);
    }
  }, [personas, activeTab, activeIndex]);

  // El panel de errores puede pedir saltar a una persona que está en otra
  // pestaña; hay que abrirla antes de poder enfocar el input.
  useEffect(() => {
    if (focusTarget?.tipo !== "persona") return;
    setActiveTab(focusTarget.tab);
    setActiveIndex(focusTarget.indice || 0);
  }, [focusTarget]);

  const activeTabConfig = personaTabs.find((tab) => tab.key === activeTab);
  const personasList = activeTabConfig?.multiple
    ? personas[activeTab] || []
    : [personas[activeTab] || buildEmptyPersona()];

  const current = personasList[activeIndex] || buildEmptyPersona();
  const multipleLabel = activeTabConfig?.label || "Persona";
  const singularLabel = multipleLabel.endsWith("s")
    ? multipleLabel.slice(0, -1)
    : multipleLabel;

  const handleFieldChange = (field, value) => {
    const updated = { ...current, [field]: value };
    onPersonaChange(activeTab, updated, activeIndex);
  };

  // Error del campo de la persona que se está viendo.
  const errorDe = (campo) => errors[`persona.${activeTab}.${activeIndex}.${campo}`];
  const nombreCampo = (campo) => `persona.${activeTab}.${activeIndex}.${campo}`;

  /** Cantidad de errores de una pestaña, para marcarla con un contador. */
  const erroresDeTab = (tabKey) =>
    Object.keys(errors).filter((clave) => clave.startsWith(`persona.${tabKey}.`)).length;

  /** Cantidad de errores de una persona concreta dentro de la pestaña activa. */
  const erroresDeIndice = (indice) =>
    Object.keys(errors).filter((clave) => clave.startsWith(`persona.${activeTab}.${indice}.`)).length;

  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {personaTabs.map((tab) => {
          const isActive = tab.key === activeTab;
          const cantidadErrores = erroresDeTab(tab.key);
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#1e8b9c] text-white shadow"
                  : cantidadErrores
                  ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
              {cantidadErrores > 0 && (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold ${
                    isActive ? "bg-white text-rose-600" : "bg-rose-500 text-white"
                  }`}
                  title={`${cantidadErrores} campo(s) con error`}
                >
                  {cantidadErrores}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {activeTabConfig?.multiple && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">
            {personasList.map((_, index) => {
              const conError = erroresDeIndice(index) > 0;
              return (
                <button
                  key={`${activeTab}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`rounded-lg border px-3 py-1 text-sm font-semibold transition ${
                    activeIndex === index
                      ? "border-[#1e8b9c] bg-[#1e8b9c]/10 text-[#1e8b9c]"
                      : conError
                      ? "border-rose-300 bg-rose-50 text-rose-600"
                      : "border-slate-200 text-slate-600 hover:border-[#1e8b9c]/50"
                  }`}
                >
                  {`${singularLabel} ${index + 1}`}
                  {conError && <span className="ml-1 text-rose-500">•</span>}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveIndex(personasList.length);
                onPersonaAdd(activeTab);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#1e8b9c] px-3 py-1 text-sm font-semibold text-[#1e8b9c] transition hover:bg-[#1e8b9c] hover:text-white"
            >
              <PlusIcon className="h-4 w-4" /> Agregar
            </button>
            {personasList.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const nextIndex = Math.max(0, activeIndex - 1);
                  setActiveIndex(nextIndex);
                  onPersonaRemove(activeTab, activeIndex);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1 text-sm font-semibold text-red-500 transition hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4" /> Eliminar
              </button>
            )}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">
             Nombres completos
             <span className="text-red-500"> *</span>
          </label>
          <input
            type="text"
            name={nombreCampo("nombreCompleto")}
            value={current.nombreCompleto}
            onChange={(e) => handleFieldChange("nombreCompleto", e.target.value)}
            className={personaInputClass(errorDe("nombreCompleto"))}
            placeholder="Ingrese el nombre completo"
          />
          <PersonaFieldError mensaje={errorDe("nombreCompleto")} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Doc. identidad
            <span className="text-red-500"> *</span>
          </label>
          <input
            type="text"
            name={nombreCampo("documentoIdentidad")}
            value={current.documentoIdentidad}
            onChange={(e) =>
              handleFieldChange("documentoIdentidad", e.target.value)
            }
            className={personaInputClass(errorDe("documentoIdentidad"))}
            placeholder="Número de documento"
          />
          <PersonaFieldError mensaje={errorDe("documentoIdentidad")} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            F. nacimiento
          </label>
          <input
            type="date"
            name={nombreCampo("fechaNacimiento")}
            value={current.fechaNacimiento}
            onChange={(e) =>
              handleFieldChange("fechaNacimiento", e.target.value)
            }
            className={personaInputClass(errorDe("fechaNacimiento"))}
          />
          <PersonaFieldError mensaje={errorDe("fechaNacimiento")} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Lic. de conducir
          </label>
          <input
            type="text"
            name={nombreCampo("licenciaConducir")}
            value={current.licenciaConducir}
            onChange={(e) =>
              handleFieldChange("licenciaConducir", e.target.value)
            }
            className={personaInputClass(errorDe("licenciaConducir"))}
            placeholder="Número de licencia"
          />
          <PersonaFieldError mensaje={errorDe("licenciaConducir")} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Categoría
          </label>
          <input
            type="text"
            name={nombreCampo("categoria")}
            value={current.categoria}
            onChange={(e) => handleFieldChange("categoria", e.target.value)}
            className={personaInputClass(errorDe("categoria"))}
            placeholder="Categoría del brevete"
          />
          <PersonaFieldError mensaje={errorDe("categoria")} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Celular
          </label>
          <input
            type="text"
            name={nombreCampo("celular")}
            value={current.celular}
            onChange={(e) => handleFieldChange("celular", e.target.value)}
            className={personaInputClass(errorDe("celular"))}
            placeholder="Número de contacto"
          />
          <PersonaFieldError mensaje={errorDe("celular")} />
        </div>

        {activeTab === "lesionados" && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Diagnóstico
              </label>
              <input
                type="text"
                name={nombreCampo("diagnostico")}
                value={current.diagnostico}
                onChange={(e) => handleFieldChange("diagnostico", e.target.value)}
                className={personaInputClass(errorDe("diagnostico"))}
              />
              <PersonaFieldError mensaje={errorDe("diagnostico")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Centro médico
              </label>
              <input
                type="text"
                name={nombreCampo("centroMedico")}
                value={current.centroMedico}
                onChange={(e) => handleFieldChange("centroMedico", e.target.value)}
                className={personaInputClass(errorDe("centroMedico"))}
              />
              <PersonaFieldError mensaje={errorDe("centroMedico")} />
            </div>
          </>
        )}
        {activeTab === "terceros" && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Placa
              </label>
              <input
                type="text"
                name={nombreCampo("placa")}
                value={current.placa}
                onChange={(e) => handleFieldChange("placa", e.target.value)}
                className={personaInputClass(errorDe("placa"))}
              />
              <PersonaFieldError mensaje={errorDe("placa")} />
            </div>
            <div>
            <label className="block text-sm font-medium text-slate-600">
              Compañía
            </label>
            <select
              value={current.companiaId || ""}
              onChange={(e) => handleFieldChange("companiaId", e.target.value)}
              className="form-select mt-1 w-full"
              disabled={companiasLoading}
            >
              <option value="">
                {companiasLoading
                  ? "Cargando compañías..."
                  : "Seleccione una compañía"}
              </option>
              {companiasOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.razonSocial}
                </option>
              ))}
            </select>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const DocumentUploader = ({ documentos, onAdd, onRemove }) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-600">
          Documentos
        </p>
        <p className="text-xs text-slate-500">
          Adjunte documentos relevantes en formato PDF, JPG o PNG.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {documentos.length === 0 ? (
            <p className="text-sm text-slate-500">
              No se han cargado documentos para este siniestro.
            </p>
          ) : (
            documentos.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#1e8b9c]/10 p-2 text-[#1e8b9c]">
                    <PaperClipIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {doc.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatFileSize(doc.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(doc.id)}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-500"
                  title="Eliminar documento"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="w-full max-w-xs">
        <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-[#1e8b9c] bg-white px-4 py-6 text-[#1e8b9c] shadow-sm transition hover:bg-[#1e8b9c] hover:text-white">
          <ArrowUpTrayIcon className="h-6 w-6" />
          <span className="text-sm font-semibold">Seleccionar archivos</span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(event) => {
              const files = Array.from(event.target.files || []);
              onAdd(files);
              event.target.value = "";
            }}
            accept=".pdf,.jpg,.jpeg,.png"
          />
        </label>
        <p className="mt-2 text-xs text-slate-400">
          Tamaño máximo sugerido: 10 MB por archivo.
        </p>
      </div>
    </div>
  </div>
);

const DocumentListManager = ({ items, draft, onDraftChange, onAdd, onEdit }) => (
  <div className="rounded-xl border border-slate-200 p-4">
    <div className="mb-4 flex items-center justify-between">
      <h4 className="text-base font-semibold text-slate-700">Lista de documentos</h4>
      <button
        type="button"
        onClick={onAdd}
        className="rounded-lg bg-[#1e8b9c] px-3 py-1 text-sm font-semibold text-white"
      >
        Agregar
      </button>
    </div>
    <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
      <input
        type="text"
        className="form-input w-full"
        placeholder="Documento"
        value={draft.documento}
        onChange={(e) => onDraftChange({ ...draft, documento: e.target.value })}
      />
      <input
        type="date"
        className="form-input w-full"
        value={draft.fechaRecepcion}
        onChange={(e) => onDraftChange({ ...draft, fechaRecepcion: e.target.value })}
      />
      <input
        type="date"
        className="form-input w-full"
        value={draft.fechaEnvio}
        onChange={(e) => onDraftChange({ ...draft, fechaEnvio: e.target.value })}
      />
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Documento</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Fecha de recepción</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Fecha de envío a la aseguradora</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.length === 0 ? (
            <tr><td colSpan={4} className="px-3 py-4 text-sm text-slate-500">Sin documentos registrados.</td></tr>
          ) : (
            items.map((item, index) => (
              <tr key={`${item.documento}-${index}`}>
                <td className="px-3 py-2 text-sm">{item.documento}</td>
                <td className="px-3 py-2 text-sm">{item.fechaRecepcion || "-"}</td>
                <td className="px-3 py-2 text-sm">{item.fechaEnvio || "-"}</td>
                <td className="px-3 py-2 text-sm">
                  <button type="button" className="text-[#1e8b9c] underline" onClick={() => onEdit(index)}>
                    Editar
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

const MovementLogEditor = ({
  movimientos,
  draft,
  onDraftChange,
  onAddMovimiento,
  onRemoveMovimiento,
  error,
  comercialesOptions = [],
  comercialesLoading = false,
}) => (
  <div className="rounded-xl border border-slate-200 p-4">
    <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Gestión <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={draft.gestion}
            onChange={(e) =>
              onDraftChange({ ...draft, gestion: e.target.value })
            }
            className="form-input mt-1 w-full"
            placeholder="Resumen de la gestión"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Comercial de siniestros
          </label>
          <select
            className="form-select mt-1 w-full"
            value={draft.comercialSiniestroId}
            onChange={(e) =>
              onDraftChange({ ...draft, comercialSiniestroId: e.target.value })
            }
            disabled={comercialesLoading}
          >
            <option value="">
              {comercialesLoading
                ? "Cargando comerciales..."
                : "Seleccione un comercial"}
            </option>
            {comercialesOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Próximo paso
          </label>
          <input
            type="date"
            className="form-input mt-1 w-full"
            value={draft.proximoPaso}
            onChange={(e) =>
              onDraftChange({ ...draft, proximoPaso: e.target.value })
            }
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Descripción
          </label>
          <textarea
            value={draft.descripcion}
            onChange={(e) =>
              onDraftChange({ ...draft, descripcion: e.target.value })
            }
            rows={3}
            className="form-textarea mt-1 w-full"
            placeholder="Detalle las acciones realizadas"
          />
        </div>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <button
          type="button"
          onClick={onAddMovimiento}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166b79]"
        >
          <PlusIcon className="h-5 w-5" /> Agregar seguimiento
        </button>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Fecha
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Gestión
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Comercial
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Próximo paso
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Descripción
            </th>
            <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {movimientos.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-500">
                No se han agregado seguimientos.
              </td>
            </tr>
          ) : (
            movimientos.map((movimiento) => (
              <tr key={movimiento.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm text-slate-600">
                  {movimiento.fecha}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {movimiento.gestion}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {movimiento.comercialSiniestroNombre || "-"}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {movimiento.proximoPaso || "-"}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {movimiento.descripcion || "-"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onRemoveMovimiento(movimiento.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-1 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4" /> Eliminar
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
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

export default function CreateSiniestroWizard({
  poliza,
  onCancel,
  onSaved,
  mode = "create",
  initialData,
  estadoOpciones = [],
  siniestroId,
  isTransportes = false,
}) {
  const [form, setForm] = useState(buildInitialForm);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Errores por campo: los produce validarSiniestro() y también el backend
  // (traducidos con mapearErroresBackend). Alimentan tanto el panel resumen
  // como el mensaje debajo de cada input.
  const [fieldErrors, setFieldErrors] = useState({});
  // Campo al que hay que saltar cuando el usuario hace clic en el panel.
  const [focusTarget, setFocusTarget] = useState(null);
  const [personas, setPersonas] = useState(buildInitialPersonas);
  const [documentos, setDocumentos] = useState([]);
  const [documentosLista, setDocumentosLista] = useState([]);
  const [documentoListaDraft, setDocumentoListaDraft] = useState({
    documento: "",
    fechaRecepcion: null,
    fechaEnvio: null,
    editIndex: -1,
  });
  const [movimientos, setMovimientos] = useState([]);
  const [movimientoDraft, setMovimientoDraft] = useState({
    gestion: "",
    descripcion: "",
    comercialSiniestroId: "",
    proximoPaso: "",
  });
  const [movimientoError, setMovimientoError] = useState("");
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculosLoading, setVehiculosLoading] = useState(false);
  const [placaOptions, setPlacaOptions] = useState([]);
  const [placaQuery, setPlacaQuery] = useState("");
  const [placaLoading, setPlacaLoading] = useState(false);
  const [vehicularUnidadesModalOpen, setVehicularUnidadesModalOpen] = useState(false);
  const [createCausalModalOpen, setCreateCausalModalOpen] = useState(false);
  const [causales, setCausales] = useState([]);
  const [causalesLoading, setCausalesLoading] = useState(false);
  const [comisarias, setComisarias] = useState([]);
  const [comisariasLoading, setComisariasLoading] = useState(false);
  const [comisariaQuery, setComisariaQuery] = useState("");
  const [talleres, setTalleres] = useState([]);
  const [talleresLoading, setTalleresLoading] = useState(false);
  const [distritos, setDistritos] = useState([]);
  const [createTallerModalOpen, setCreateTallerModalOpen] = useState(false);
  const [situaciones, setSituaciones] = useState([]);
  const [situacionesLoading, setSituacionesLoading] = useState(false);
  const [estadosCatalogo, setEstadosCatalogo] = useState([]);
  const [estadosLoading, setEstadosLoading] = useState(false);
  const [alcoholemias, setAlcoholemias] = useState([]);
  const [alcoholemiasLoading, setAlcoholemiasLoading] = useState(false);
  const [comercialesSiniestros, setComercialesSiniestros] = useState([]);
  const [comercialesSiniestrosLoading, setComercialesSiniestrosLoading] =
    useState(false);
  const [companias, setCompanias] = useState([]);
  const [companiasLoading, setCompaniasLoading] = useState(false);
  const [ejecutivosComerciales, setEjecutivosComerciales] = useState([]);
  const [ejecutivosComercialesLoading, setEjecutivosComercialesLoading] =
    useState(false);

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
  const polizaIdNumber = useMemo(
    () =>
      Number(
        getPolizaDisplayValue(poliza, ["id", "Id", "polizaId", "PolizaId"])
      ) || 0,
    [poliza]
  );

  useEffect(() => {
    setError("");
  }, []);

  useEffect(() => {
    if (!initialData) return;
    setForm((prev) => ({ ...prev, ...initialData }));
    if (initialData.personasInvolucradas) {
      setPersonas(normalizePersonas(initialData.personasInvolucradas));
    }
    if (Array.isArray(initialData.documentos)) {
      setDocumentos(initialData.documentos);
    }
    if (Array.isArray(initialData.listaDocumentos)) {
      setDocumentosLista(initialData.listaDocumentos);
    }
    if (Array.isArray(initialData.seguimientos)) {
      setMovimientos(
        initialData.seguimientos.map((mov) => ({
          ...mov,
          proximoPaso:
            toDateOnly(
              mov.proximoPaso ||
                mov.ProximoPaso ||
                mov.proximoPasoFecha ||
                mov.ProximoPasoFecha ||
                mov.fechaProximoPaso ||
                mov.FechaProximoPaso
            ) || "",
        }))
      );
    }
  }, [initialData]);


  useEffect(() => {
    let isMounted = true;

    const loadEstados = async () => {
      setEstadosLoading(true);
      try {
        const response = await ApiService.get("/SiniestroEstado/Obtener");
        if (!isMounted) return;
        const estadosResponse =
          response?.data && Array.isArray(response.data?.data)
            ? response.data.data
            : Array.isArray(response?.data)
            ? response.data
            : [];
        setEstadosCatalogo(estadosResponse);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando estados de siniestro", err);
        setEstadosCatalogo([]);
      }
      if (isMounted) {
        setEstadosLoading(false);
      }
    };

    loadEstados();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadDistritos = async () => {
      try {
        const response = await ApiService.get("/Distrito", {
          page: 1,
          pageSize: 9999,
        });
        if (!isMounted) return;
        setDistritos(Array.isArray(response?.data) ? response.data : []);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando distritos", err);
        setDistritos([]);
      }
    };

    loadDistritos();

    return () => {
      isMounted = false;
    };
  }, []);

  const loadCausalesCatalog = useCallback(async () => {
    setCausalesLoading(true);
    try {
      const response = await ApiService.get("/SiniestroCausal", {
        page: 1,
        pageSize: 200,
      });
      setCausales(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Error cargando catálogo /SiniestroCausal", err);
      setCausales([]);
    } finally {
      setCausalesLoading(false);
    }
  }, []);

  const loadTalleresCatalog = useCallback(async () => {
    setTalleresLoading(true);
    try {
      const response = await ApiService.get("/SiniestroTaller", {
        page: 1,
        pageSize: 200,
      });
      setTalleres(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Error cargando catálogo /SiniestroTaller", err);
      setTalleres([]);
    } finally {
      setTalleresLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadComercialesSiniestros = async () => {
      setComercialesSiniestrosLoading(true);
      try {
        const { data } = await ApiService.get(
          "/Trabajador/ObtenerComercialesSiniestros"
        );
        if (!isMounted) return;
        setComercialesSiniestros(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando comerciales de siniestros", err);
        setComercialesSiniestros([]);
      }
      if (isMounted) {
        setComercialesSiniestrosLoading(false);
      }
    };

    loadComercialesSiniestros();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCompanias = async () => {
      setCompaniasLoading(true);
      try {
        const response = await ApiService.get("/Compania/Obtener");
        if (!isMounted) return;
        const companiasResponse =
          response?.data && Array.isArray(response.data?.data)
            ? response.data.data
            : Array.isArray(response?.data)
            ? response.data
            : [];
        setCompanias(companiasResponse);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando compañías", err);
        setCompanias([]);
      }
      if (isMounted) {
        setCompaniasLoading(false);
      }
    };

    loadCompanias();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadEjecutivosComerciales = async () => {
      setEjecutivosComercialesLoading(true);
      try {
        const response = await ApiService.get("/Trabajador/ObtenerComerciales");
        if (!isMounted) return;
        const comercialesResponse =
          response?.data && Array.isArray(response.data?.data)
            ? response.data.data
            : Array.isArray(response?.data)
            ? response.data
            : [];
        setEjecutivosComerciales(comercialesResponse);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error cargando ejecutivos comerciales", err);
        setEjecutivosComerciales([]);
      }
      if (isMounted) {
        setEjecutivosComercialesLoading(false);
      }
    };

    loadEjecutivosComerciales();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCatalog = async (endpoint, setter, loadingSetter) => {
      loadingSetter(true);
      try {
        const response = await ApiService.get(endpoint, {
          page: 1,
          pageSize: 200,
        });
        if (!isMounted) return;
        setter(Array.isArray(response?.data) ? response.data : []);
      } catch (err) {
        if (!isMounted) return;
        console.error(`Error cargando catálogo ${endpoint}`, err);
        setter([]);
      }
      if (isMounted) {
        loadingSetter(false);
      }
    };

    loadCatalog("/SiniestroCausal", setCausales, setCausalesLoading);
    loadCatalog("/SiniestroComisaria", setComisarias, setComisariasLoading);
    loadCatalog("/SiniestroTaller", setTalleres, setTalleresLoading);
    loadCatalog(
      "/SiniestroSituacion",
      setSituaciones,
      setSituacionesLoading
    );
    loadCatalog(
      "/SiniestroAlcoholemia",
      setAlcoholemias,
      setAlcoholemiasLoading
    );

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!poliza) return;
    if (mode === "edit") return;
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
    const siguienteNroSec = getPolizaDisplayValue(poliza, [
      "siguienteNroSec",
      "SiguienteNroSec",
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
      nroSec: siguienteNroSec || "",
      emision: emision ? String(emision).substring(0, 10) : "",
      ejecutivoId: ejecutivoId ? String(ejecutivoId) : "",
    });
    setCurrentStep(1);
    setError("");
    setPlacaQuery("");
    setComisariaQuery("");
    setPersonas(buildInitialPersonas());
    setDocumentos([]);
    setMovimientos([]);
    setMovimientoDraft({
      gestion: "",
      descripcion: "",
      comercialSiniestroId: "",
    });
    setMovimientoError("");
  }, [mode, poliza, polizaRamo]);

  const selectedCausalId = form.causalId;
  const selectedComisariaId = form.comisariaId;
  const selectedTallerId = form.tallerId;
  const selectedSituacionEventoId = form.situacionEventoId;

  const causalOptions = useMemo(() => {
    const normalized = (Array.isArray(causales) ? causales : [])
      .map((causal) => {
        const id =
          causal?.causalId ??
          causal?.id ??
          causal?.Id ??
          causal?.value ??
          causal?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          causal?.nombre ??
          causal?.descripcion ??
          causal?.detalle ??
          causal?.Nombre ??
          causal?.Descripcion ??
          `Causal ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);

    if (
      selectedCausalId &&
      !normalized.some((option) => option.id === String(selectedCausalId))
    ) {
      normalized.push({
        id: String(selectedCausalId),
        nombre: `Seleccionada (${selectedCausalId})`,
      });
    }

    return normalized.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [causales, selectedCausalId]);

  const comisariaOptions = useMemo(() => {
    const normalized = (Array.isArray(comisarias) ? comisarias : [])
      .map((comisaria) => {
        const id =
          comisaria?.comisariaId ??
          comisaria?.id ??
          comisaria?.Id ??
          comisaria?.value ??
          comisaria?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          comisaria?.nombre ??
          comisaria?.descripcion ??
          comisaria?.direccion ??
          comisaria?.Nombre ??
          comisaria?.Descripcion ??
          `Comisaría ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);

    if (
      selectedComisariaId &&
      !normalized.some((option) => option.id === String(selectedComisariaId))
    ) {
      normalized.push({
        id: String(selectedComisariaId),
        nombre: `Seleccionada (${selectedComisariaId})`,
      });
    }

    return normalized.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [comisarias, selectedComisariaId]);

  const comercialesSiniestrosOptions = useMemo(() => {
    return (Array.isArray(comercialesSiniestros) ? comercialesSiniestros : [])
      .map((item) => {
        const id =
          item?.id ??
          item?.trabajadorId ??
          item?.idTrabajador ??
          item?.Id ??
          item?.value ??
          item?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          item?.nombre ??
          item?.nombreCompleto ??
          item?.descripcion ??
          item?.ejecutivo ??
          item?.label ??
          item?.razonSocial ??
          item?.razon_social ??
          item?.fullName ??
          item?.full_name ??
          item?.nombreTrabajador ??
          item?.Nombre ??
          item?.NombreCompleto ??
          item?.texto ??
          item?.NombreEjecutivo;
        return { id: String(id), nombre: nombre || String(id) };
      })
      .filter(Boolean)
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [comercialesSiniestros]);

  const ejecutivosComercialesOptions = useMemo(() => {
    const normalized = (Array.isArray(ejecutivosComerciales)
      ? ejecutivosComerciales
      : []
    )
      .map((item) => {
        const id =
          item?.id ??
          item?.trabajadorId ??
          item?.idTrabajador ??
          item?.Id ??
          item?.value ??
          item?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          item?.nombre ??
          item?.nombreCompleto ??
          item?.descripcion ??
          item?.ejecutivo ??
          item?.label ??
          item?.razonSocial ??
          item?.fullName ??
          item?.nombreTrabajador ??
          item?.Nombre ??
          item?.NombreCompleto ??
          item?.texto;
        return { id: String(id), nombre: nombre || String(id) };
      })
      .filter(Boolean);

    const deduped = Array.from(
      new Map(normalized.map((option) => [option.id, option])).values()
    );

    return deduped.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [ejecutivosComerciales]);

  const alcoholemiaOptions = useMemo(() => {
    const normalized = (Array.isArray(alcoholemias) ? alcoholemias : [])
      .map((item) => {
        const id =
          item?.alcoholemiaId ?? item?.id ?? item?.Id ?? item?.value ?? item?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          item?.nombre ?? item?.Nombre ?? item?.descripcion ?? `Alcoholemia ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);

    const selectedId = form.alcoholemiaId;
    if (selectedId && !normalized.some((option) => option.id === String(selectedId))) {
      normalized.push({
        id: String(selectedId),
        nombre: `Seleccionada (${selectedId})`,
      });
    }

    return normalized.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [alcoholemias, form.alcoholemiaId]);

  const selectedAlcoholemia = useMemo(() => {
    const currentId = form.alcoholemiaId;
    if (!currentId) return null;
    return alcoholemiaOptions.find((option) => option.id === String(currentId)) || null;
  }, [alcoholemiaOptions, form.alcoholemiaId]);

  const requiresAlcoholQuantity = useMemo(() => {
    if (!selectedAlcoholemia?.nombre) return false;
    const normalizedName = selectedAlcoholemia.nombre
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
    return ["si", "positivo", "positiva"].includes(normalizedName);
  }, [selectedAlcoholemia]);

  useEffect(() => {
    if (selectedAlcoholemia && !requiresAlcoholQuantity && form.cantidadAlcoholemia) {
      setForm((prev) => ({ ...prev, cantidadAlcoholemia: "" }));
    }
  }, [selectedAlcoholemia, requiresAlcoholQuantity, form.cantidadAlcoholemia]);

  useEffect(() => {
    if (!form.comisariaId) {
      setComisariaQuery("");
      return;
    }
    const match = comisariaOptions.find(
      (option) => option.id === String(form.comisariaId)
    );
    if (match) {
      setComisariaQuery(`${match.nombre} (${match.id})`);
    }
  }, [form.comisariaId, comisariaOptions]);

  const tallerOptions = useMemo(() => {
    const normalized = (Array.isArray(talleres) ? talleres : [])
      .map((taller) => {
        const id =
          taller?.tallerId ??
          taller?.id ??
          taller?.Id ??
          taller?.value ??
          taller?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          taller?.nombre ??
          taller?.razonSocial ??
          taller?.descripcion ??
          taller?.Nombre ??
          taller?.RazonSocial ??
          `Taller ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);

    if (
      selectedTallerId &&
      !normalized.some((option) => option.id === String(selectedTallerId))
    ) {
      normalized.push({
        id: String(selectedTallerId),
        nombre: `Seleccionado (${selectedTallerId})`,
      });
    }

    return normalized.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [talleres, selectedTallerId]);

  const situacionOptions = useMemo(() => {
    const normalized = (Array.isArray(situaciones) ? situaciones : [])
      .map((situacion) => {
        const id =
          situacion?.situacionEventoId ??
          situacion?.situacionId ??
          situacion?.id ??
          situacion?.Id ??
          situacion?.codigo;
        if (id == null || id === "") return null;
        const nombre =
          situacion?.nombre ??
          situacion?.descripcion ??
          situacion?.detalle ??
          situacion?.Nombre ??
          situacion?.Descripcion ??
          `Situación ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);

    if (
      selectedSituacionEventoId &&
      !normalized.some((option) => option.id === String(selectedSituacionEventoId))
    ) {
      normalized.push({
        id: String(selectedSituacionEventoId),
        nombre: `Seleccionada (${selectedSituacionEventoId})`,
      });
    }

    return normalized.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [selectedSituacionEventoId, situaciones]);

  const estadoOptionsNormalized = useMemo(() => {
    const source = (Array.isArray(estadosCatalogo) && estadosCatalogo.length > 0)
      ? estadosCatalogo
      : (Array.isArray(estadoOpciones) ? estadoOpciones : []);

    return source
      .map((estado) => {
        const id =
          estado?.estadoSiniestroId ?? estado?.id ?? estado?.Id ?? estado?.codigo;
        if (id == null || id === "") return null;
        const nombre = estado?.nombre ?? estado?.Nombre ?? `Estado ${id}`;
        return { id: String(id), nombre };
      })
      .filter(Boolean);
  }, [estadoOpciones, estadosCatalogo]);

  const siniestroSectionOrder = useMemo(
    () => getSiniestroSectionOrder(isTransportes),
    [isTransportes]
  );

  const loadVehiculos = useCallback(async () => {
    if (!polizaIdNumber) {
      setVehiculos([]);
      setPlacaOptions([]);
      return;
    }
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
  }, [polizaIdNumber]);

  useEffect(() => {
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
  }, [placaQuery, polizaIdNumber, vehiculos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (
      name === "vehiculoPlacaDetalleSiniestro" ||
      name === "vehiculoPlaca"
    ) {
      setPlacaQuery(value);
    }
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "vehiculoPlacaDetalleSiniestro"
        ? { vehiculoPlaca: value }
        : {}),
      ...(name === "vehiculoPlaca" ? { vehiculoPlacaDetalleSiniestro: value } : {}),
      ...(name === "gravedadDetalleSiniestro" ? { gravedad: value } : {}),
      ...(name === "gravedad" ? { gravedadDetalleSiniestro: value } : {}),
      ...(name === "cantidadAlcohol" ? { cantidadAlcoholemia: value } : {}),
      ...(name === "cantidadAlcoholemia" ? { cantidadAlcohol: value } : {}),
    }));

    // Al corregir un campo su error desaparece de inmediato, en vez de esperar
    // al próximo intento de guardado.
    limpiarError(name);
  };

  const handlePlacaChange = (value) => {
    setForm((prev) => ({
      ...prev,
      vehiculoPlaca: value,
      vehiculoPlacaDetalleSiniestro: value,
    }));
    setPlacaQuery(value);
  };

  const handleVehicularUnidadesClose = async () => {
    setVehicularUnidadesModalOpen(false);
  };

  const handleVehicularUnidadSaved = async (placa = "") => {
    await loadVehiculos();
    if (placa) {
      handlePlacaChange(placa);
    }
  };

  const handleComisariaChange = (value) => {
    setComisariaQuery(value);
    const trimmed = value.trim();
    const idFromPattern = trimmed.match(/\(([^()]+)\)\s*$/)?.[1];
    const match = comisariaOptions.find((option) => {
      if (!trimmed) return false;
      const normalizedName = option.nombre.toLowerCase();
      const normalizedValue = trimmed.toLowerCase();
      return (
        option.id === trimmed ||
        option.id === idFromPattern ||
        normalizedName === normalizedValue ||
        `${option.nombre} (${option.id})`.toLowerCase() === normalizedValue
      );
    });

    setForm((prev) => ({
      ...prev,
      comisariaId: match ? match.id : "",
    }));
  };

  const handlePersonaChange = (rol, updatedPersona, index = 0) => {
    // Se limpian los errores de los campos que efectivamente cambiaron. Va fuera
    // del updater de setPersonas: un updater debe ser puro.
    const anterior = Array.isArray(personas[rol]) ? personas[rol][index] : personas[rol];
    Object.keys(updatedPersona || {}).forEach((campo) => {
      if (anterior?.[campo] !== updatedPersona[campo]) {
        limpiarError(`persona.${rol}.${index}.${campo}`);
      }
    });

    setPersonas((prev) => {
      if (Array.isArray(prev[rol])) {
        const nextList = [...prev[rol]];
        nextList[index] = { ...buildEmptyPersona(), ...updatedPersona };
        return { ...prev, [rol]: nextList };
      }
      return {
        ...prev,
        [rol]: { ...buildEmptyPersona(), ...updatedPersona },
      };
    });
  };

  const handlePersonaAdd = (rol) => {
    setPersonas((prev) => {
      if (!Array.isArray(prev[rol])) return prev;
      return { ...prev, [rol]: [...prev[rol], buildEmptyPersona()] };
    });
  };

  const handlePersonaRemove = (rol, index) => {
    setPersonas((prev) => {
      if (!Array.isArray(prev[rol])) return prev;
      if (prev[rol].length <= 1) return prev;
      const nextList = prev[rol].filter((_, idx) => idx !== index);
      return { ...prev, [rol]: nextList.length ? nextList : [buildEmptyPersona()] };
    });
  };

  const handleDocumentAdd = (files) => {
    if (!files || files.length === 0) {
      return;
    }
    setDocumentos((prev) => {
      const existingKeys = new Set(prev.map((doc) => doc.key));
      const additions = files
        .map((file) => {
          const key = `${file.name}-${file.size}-${file.lastModified}`;
          if (existingKeys.has(key)) {
            return null;
          }
          return {
            id: `${key}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
            key,
            file,
            name: file.name,
            size: file.size,
            type: file.type,
          };
        })
        .filter(Boolean);
      return [...prev, ...additions];
    });
  };

  const handleDocumentRemove = (id) => {
    setDocumentos((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleMovimientoDraftChange = (nextDraft) => {
    setMovimientoError("");
    setMovimientoDraft(nextDraft);
  };

  const handleAddMovimiento = () => {
    if (!movimientoDraft.gestion.trim()) {
      setMovimientoError("Complete la gestión para registrar el seguimiento");
      return;
    }

    const now = new Date();
    const displayDate = now.toLocaleString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const proximoPasoValue =
      toDateOnly(movimientoDraft.proximoPaso) || movimientoDraft.proximoPaso || "";

    setMovimientos((prev) => [
      ...prev,
      {
        id: `${now.getTime()}-${Math.random().toString(16).slice(2)}`,
        fecha: displayDate,
        timestamp: now.toISOString(),
        gestion: movimientoDraft.gestion.trim(),
        descripcion: movimientoDraft.descripcion.trim(),
        comercialSiniestroId: movimientoDraft.comercialSiniestroId
          ? String(movimientoDraft.comercialSiniestroId)
          : "",
        comercialSiniestroNombre: comercialesSiniestrosOptions.find(
          (option) => option.id === movimientoDraft.comercialSiniestroId
        )?.nombre,
        proximoPaso: proximoPasoValue,
      },
    ]);
    setMovimientoDraft({
      gestion: "",
      descripcion: "",
      comercialSiniestroId: "",
      proximoPaso: "",
    });
    setMovimientoError("");
  };

  const handleRemoveMovimiento = (id) => {
    setMovimientos((prev) => prev.filter((mov) => mov.id !== id));
  };

  const handleAddDocumentoLista = () => {
    if (!documentoListaDraft.documento.trim()) return;
    const item = {
      documento: documentoListaDraft.documento.trim(),
      fechaRecepcion: documentoListaDraft.fechaRecepcion || null,
      fechaEnvio: documentoListaDraft.fechaEnvio || null,
    };
    setDocumentosLista((prev) => {
      if (documentoListaDraft.editIndex >= 0) {
        return prev.map((doc, index) =>
          index === documentoListaDraft.editIndex ? item : doc
        );
      }
      return [...prev, item];
    });
    setDocumentoListaDraft({
      documento: "",
      fechaRecepcion: null,
      fechaEnvio: null,
      editIndex: -1,
    });
  };

  const handleEditDocumentoLista = (index) => {
    const target = documentosLista[index];
    if (!target) return;
    setDocumentoListaDraft({
      documento: target.documento || "",
      fechaRecepcion: target.fechaRecepcion || null,
      fechaEnvio: target.fechaEnvio || null,
      editIndex: index,
    });
  };

  /** Quita el error de un campo (o de una clave compuesta de colección). */
  const limpiarError = useCallback((clave) => {
    if (!clave) return;
    setFieldErrors((prev) => {
      if (!prev[clave]) return prev;
      const siguiente = { ...prev };
      delete siguiente[clave];
      return siguiente;
    });
  }, []);

  /** Corre la validación completa y deja los errores en pantalla. */
  const validarTodo = useCallback(() => {
    const { errores } = validarSiniestro({
      form,
      personas,
      personaTabs,
      documentos,
      documentosLista,
      movimientos,
      isTransportes,
      requiresAlcoholQuantity,
    });
    return errores;
  }, [
    documentos,
    documentosLista,
    form,
    isTransportes,
    movimientos,
    personas,
    requiresAlcoholQuantity,
  ]);

  /**
   * Lleva el foco al campo que el usuario eligió en el panel de errores.
   * Para personas hay que abrir antes la pestaña correcta, de eso se encarga
   * PersonaTabs mediante focusTarget.
   */
  const irAlCampo = useCallback((item) => {
    const { focus, paso } = item;
    setCurrentStep(paso);
    setFocusTarget(focus);

    const selector =
      focus.tipo === "persona"
        ? `[name="persona.${focus.tab}.${focus.indice}.${focus.campo}"]`
        : focus.tipo === "campo"
        ? `[name="${focus.name}"]`
        : focus.tipo === "movimiento"
        ? `[data-field="movimiento.${focus.indice}.gestion"]`
        : focus.tipo === "listaDocumento"
        ? `[data-field="listaDocumento.${focus.indice}.documento"]`
        : `[data-field="documento.${focus.indice}"]`;

    // El cambio de paso o de pestaña se aplica en el próximo render, por eso
    // el foco se pide después de que React haya pintado.
    requestAnimationFrame(() => {
      const elemento = document.querySelector(selector);
      if (!elemento) return;
      elemento.scrollIntoView({ behavior: "smooth", block: "center" });
      if (typeof elemento.focus === "function") elemento.focus({ preventScroll: true });
    });
  }, []);

  const handleNext = () => {
    // Solo se evalúa el paso 1: mostrar acá los errores del paso 2 sería señalar
    // campos que el usuario todavía no vio.
    const errores = validarTodo();
    const erroresPaso1 = Object.fromEntries(
      Object.entries(errores).filter(([clave]) => descripcionError(clave).paso === 1)
    );

    setFieldErrors(erroresPaso1);

    const claves = Object.keys(erroresPaso1);
    if (claves.length) {
      setError("");
      irAlCampo(descripcionError(claves[0]));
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

    // Validación completa antes de tocar la red: así el usuario ve todo lo que
    // falta de una sola vez y no descubre los errores de a uno.
    const errores = validarTodo();
    setFieldErrors(errores);

    if (Object.keys(errores).length) {
      const paso = primerPasoConError(errores);
      if (paso && paso !== currentStep) setCurrentStep(paso);
      // El panel de errores está al inicio del formulario.
      requestAnimationFrame(() => {
        document
          .getElementById("siniestro-error-summary")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }

    setLoading(true);
    try {
      const payload = buildSiniestroPayload({
        form,
        personas,
        documentos,
        documentosLista,
        movimientos,
        personaTabs,
        toDateOnly,
        toTimeValue,
        toDecimalOrNull,
        toNumberOrNull,
      });

      let savedResponse = null;
      if (mode === "edit") {
        // El endpoint de actualización recibe JSON ([FromBody]); enviar
        // multipart devolvía 415. Los adjuntos en edición se gestionan por
        // /Siniestro/{id}/Documentos.
        savedResponse = await ApiService.put(
          `/Siniestro/Actualizar/${siniestroId || form.siniestroId || ""}`,
          { ...payload, SiniestroId: Number(siniestroId || form.siniestroId) }
        );
      } else {
        const formData = new FormData();
        formData.append("Registro", JSON.stringify(payload));
        documentos.forEach((doc) => {
          if (doc.file) {
            formData.append("Archivos", doc.file, doc.name);
          }
        });

        savedResponse = await ApiService.post("/Siniestro/Crear", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      onSaved?.(savedResponse);
    } catch (err) {
      console.error("Error guardando siniestro", err);

      // El backend devuelve errors: { campo: mensaje }. Se traducen a las
      // claves del formulario para poder mostrarlos en el campo exacto.
      const erroresBackend = err?.response?.data?.errors;
      if (erroresBackend && Object.keys(erroresBackend).length) {
        const rastro = buildPersonaTrail({ personas, personaTabs });
        const mapeados = mapearErroresBackend(erroresBackend, rastro);
        setFieldErrors(mapeados);

        const paso = primerPasoConError(mapeados);
        if (paso && paso !== currentStep) setCurrentStep(paso);
        requestAnimationFrame(() => {
          document
            .getElementById("siniestro-error-summary")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }

      setError(
        err?.response?.data?.message ||
          "No se pudo registrar el siniestro. Revise su conexión e intente nuevamente."
      );
    }
    setLoading(false);
  };

  if (!poliza && mode !== "edit") {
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
      <PageHeader
        title={mode === "edit" ? "Editar siniestro" : "Nuevo siniestro"}
        subtitle="Registro de siniestro"
        backLabel="Volver a siniestros"
        onCancel={onCancel}
      />

      <StepIndicator currentStep={currentStep} />

      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 md:p-6 dark:border-slate-700 dark:bg-slate-800/40">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryItem label="N° póliza" value={form.polizaNumero} />
          <SummaryItem label="Contratante" value={form.contratanteNombre} />
          <SummaryItem label="Ramo" value={polizaRamo} />
          <SummaryItem label="Emisión" value={form.emision ? form.emision : "-"}/>
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-6 flex-1 overflow-y-auto">
        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div id="siniestro-error-summary">
          <ErrorSummary errors={fieldErrors} onGoTo={irAlCampo} />
        </div>

        {currentStep === 1 && (
          <div className="space-y-8">
            <InformacionGeneral
              form={form}
              onChange={handleChange}
              mode={mode}
              estadosLoading={estadosLoading}
              estadoOptionsNormalized={estadoOptionsNormalized}
              errors={fieldErrors}
            />

            <ResponsablesContacto
              form={form}
              onChange={handleChange}
              ejecutivosComercialesLoading={ejecutivosComercialesLoading}
              ejecutivosComercialesOptions={ejecutivosComercialesOptions}
              errors={fieldErrors}
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8">
            {isTransportes && (
              <TransportesDetailsSection
                form={form}
                handleChange={handleChange}
                causalOptions={causalOptions}
                causalesLoading={causalesLoading}
                alcoholemiaOptions={alcoholemiaOptions}
                alcoholemiasLoading={alcoholemiasLoading}
                requiresAlcoholQuantity={requiresAlcoholQuantity}
                comisariaOptions={comisariaOptions}
                comisariasLoading={comisariasLoading}
                comisariaQuery={comisariaQuery}
                handleComisariaChange={handleComisariaChange}
                estadoOptionsNormalized={estadoOptionsNormalized}
                estadosLoading={estadosLoading}
                situacionOptions={situacionOptions}
                situacionesLoading={situacionesLoading}
                placaOptions={placaOptions}
                placaLoading={placaLoading}
                vehiculosLoading={vehiculosLoading}
                allowCreateCausal
                onCreateCausal={() => setCreateCausalModalOpen(true)}
                onCreatePlaca={() => setVehicularUnidadesModalOpen(true)}
                polizaId={polizaIdNumber}
                errors={fieldErrors}
              />
            )}
            {!isTransportes && (
              <SiniestroDetalles
                form={form}
                handleChange={handleChange}
                causalOptions={causalOptions}
                causalesLoading={causalesLoading}
                alcoholemiaOptions={alcoholemiaOptions}
                alcoholemiasLoading={alcoholemiasLoading}
                requiresAlcoholQuantity={requiresAlcoholQuantity}
                comisariaOptions={comisariaOptions}
                comisariasLoading={comisariasLoading}
                comisariaQuery={comisariaQuery}
                handleComisariaChange={handleComisariaChange}
                placaOptions={placaOptions}
                placaLoading={placaLoading}
                vehiculosLoading={vehiculosLoading}
                allowCreateCausal
                onCreateCausal={() => setCreateCausalModalOpen(true)}
                onCreatePlaca= {() => setVehicularUnidadesModalOpen(true)}
                polizaId={polizaIdNumber}
                errors={fieldErrors}
              />
            )}

            <section>
              <div className="mb-4 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100">
                  Personas involucradas
                </h3>
                <p className="text-sm text-slate-500">
                  Complete la información de conductor, copiloto, lesionados y terceros vinculados al siniestro.
                  Si carga datos de una persona, el nombre y el documento son obligatorios.
                </p>
              </div>
              <PersonaTabs
                personas={personas}
                onPersonaChange={handlePersonaChange}
                onPersonaAdd={handlePersonaAdd}
                onPersonaRemove={handlePersonaRemove}
                companiasOptions={companias}
                companiasLoading={companiasLoading}
                errors={fieldErrors}
                focusTarget={focusTarget}
              />
            </section>

            {!isTransportes && (
              <DetallesReparacion
                isTransportes={isTransportes}
                form={form}
                handleChange={handleChange}
                talleresLoading={talleresLoading}
                tallerOptions={tallerOptions}
                setCreateTallerModalOpen={setCreateTallerModalOpen}
                errors={fieldErrors}
              />
            )}

            <ListaDocumentosSection
              items={documentosLista}
              draft={documentoListaDraft}
              onDraftChange={setDocumentoListaDraft}
              onAdd={handleAddDocumentoLista}
              onEdit={handleEditDocumentoLista}
              errors={fieldErrors}
            />

            <ObservacionesSection
              value={form.observaciones}
              onChange={handleChange}
              errors={fieldErrors}
            />

            <DocumentosSiniestroSection
              documentos={documentos}
              onAdd={handleDocumentAdd}
              onRemove={handleDocumentRemove}
              errors={fieldErrors}
            />

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Bitácora de movimientos
              </h3>
              <BitacoraMovimientosSection
                movimientos={movimientos}
                draft={movimientoDraft}
                onDraftChange={handleMovimientoDraftChange}
                onAddMovimiento={handleAddMovimiento}
                onRemoveMovimiento={handleRemoveMovimiento}
                error={movimientoError}
                comercialesOptions={comercialesSiniestrosOptions}
                comercialesLoading={comercialesSiniestrosLoading}
                errors={fieldErrors}
              />
            </section>

            {!isTransportes && (
              <EstadoSiniestroSection
                form={form}
                handleChange={handleChange}
                estadosLoading={estadosLoading}
                estadoOptionsNormalized={estadoOptionsNormalized}
                errors={fieldErrors}
              />
            )}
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
      <VehicularUnidadCreateModal
        open={vehicularUnidadesModalOpen && polizaIdNumber > 0}
        polizaId={polizaIdNumber}
        onClose={handleVehicularUnidadesClose}
        onSaved={handleVehicularUnidadSaved}
      />
      <CreateCausalModal
        open={createCausalModalOpen}
        onClose={() => setCreateCausalModalOpen(false)}
        onSaved={async () => {
          setCreateCausalModalOpen(false);
          await loadCausalesCatalog();
        }}
      />
      <CreateTallerModal
        open={createTallerModalOpen}
        distritos={distritos}
        onClose={() => setCreateTallerModalOpen(false)}
        onSaved={async () => {
          setCreateTallerModalOpen(false);
          await loadTalleresCatalog();
        }}
      />
    </div>
  );
}
