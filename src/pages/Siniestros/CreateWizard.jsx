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
import { buildInitialForm, getPolizaDisplayValue } from "./createHelpers";
import TransportesDetailsSection from "./TransportesDetailsSection";
import { VehicularUnidadCreateModal } from "../Polizas/Extractos/VehicularUnidades";
import CreateCausalModal from "./Causales/Create";
import CreateTallerModal from "./Talleres/Create";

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
  nombreCompleto: "",
  documentoIdentidad: "",
  fechaNacimiento: "",
  licenciaConducir: "",
  categoria: "",
  celular: "",
  companiaId: "",
  diagnostico: "",
  centroMedico: "",
  placa: "",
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

const PersonaTabs = ({
  personas,
  onPersonaChange,
  onPersonaAdd,
  onPersonaRemove,
  companiasOptions = [],
  companiasLoading = false,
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

  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {personaTabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#1e8b9c] text-white shadow"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {activeTabConfig?.multiple && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">
            {personasList.map((_, index) => (
              <button
                key={`${activeTab}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`rounded-lg border px-3 py-1 text-sm font-semibold transition ${
                  activeIndex === index
                  ? "border-[#1e8b9c] bg-[#1e8b9c]/10 text-[#1e8b9c]"
                    : "border-slate-200 text-slate-600 hover:border-[#1e8b9c]/50"
                }`}
              >
                {`${singularLabel} ${index + 1}`}
              </button>
            ))}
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
             {/* <span className="text-red-500">*</span> */}
          </label>
          <input
            type="text"
            value={current.nombreCompleto}
            onChange={(e) => handleFieldChange("nombreCompleto", e.target.value)}
            className="form-input mt-1 w-full"
            placeholder="Ingrese el nombre completo"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Doc. identidad
            {/* {activeTab !== "lesionados" && activeTab !== "terceros" && (
              <span className="text-red-500"> *</span>
            )} */}
          </label>
          <input
            type="text"
            value={current.documentoIdentidad}
            onChange={(e) =>
              handleFieldChange("documentoIdentidad", e.target.value)
            }
            className="form-input mt-1 w-full"
            placeholder="Número de documento"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            F. nacimiento
            {/* {activeTab !== "lesionados" && activeTab !== "terceros" && (
              <span className="text-red-500"> *</span>
            )} */}
          </label>
          <input
            type="date"
            value={current.fechaNacimiento}
            onChange={(e) =>
              handleFieldChange("fechaNacimiento", e.target.value)
            }
            className="form-input mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Lic. de conducir
            {/* {activeTab === "conductor" && (
              <span className="text-red-500"> *</span>
            )} */}
          </label>
          <input
            type="text"
            value={current.licenciaConducir}
            onChange={(e) =>
              handleFieldChange("licenciaConducir", e.target.value)
            }
            className="form-input mt-1 w-full"
            placeholder="Número de licencia"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Categoría
          </label>
          <input
            type="text"
            value={current.categoria}
            onChange={(e) => handleFieldChange("categoria", e.target.value)}
            className="form-input mt-1 w-full"
            placeholder="Categoría del brevete"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Celular
          </label>
          <input
            type="text"
            value={current.celular}
            onChange={(e) => handleFieldChange("celular", e.target.value)}
            className="form-input mt-1 w-full"
            placeholder="Número de contacto"
          />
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
        {activeTab === "lesionados" && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Diagnóstico
              </label>
              <input
                type="text"
                value={current.diagnostico}
                onChange={(e) => handleFieldChange("diagnostico", e.target.value)}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Centro médico
              </label>
              <input
                type="text"
                value={current.centroMedico}
                onChange={(e) => handleFieldChange("centroMedico", e.target.value)}
                className="form-input mt-1 w-full"
              />
            </div>
          </>
        )}
        {activeTab === "terceros" && (
          <div>
            <label className="block text-sm font-medium text-slate-600">
              Placa
            </label>
            <input
              type="text"
              value={current.placa}
              onChange={(e) => handleFieldChange("placa", e.target.value)}
              className="form-input mt-1 w-full"
            />
          </div>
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
}) {
  const [form, setForm] = useState(buildInitialForm);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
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
  const isTransportes = useMemo(() => {
    const ramo = String(form.ramo || polizaRamo || "").toUpperCase();
    return ramo.includes("TRANSPORTE");
  }, [form.ramo, polizaRamo]);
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
  }, [poliza, polizaRamo]);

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
    return selectedAlcoholemia.nombre.toLowerCase() === "si";
  }, [selectedAlcoholemia]);

  useEffect(() => {
    if (!requiresAlcoholQuantity && form.cantidadAlcoholemia) {
      setForm((prev) => ({ ...prev, cantidadAlcoholemia: "" }));
    }
  }, [requiresAlcoholQuantity, form.cantidadAlcoholemia]);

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
    loadVehiculos();
  }, [loadVehiculos]);

  useEffect(() => {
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
      const participantesPayload = personaTabs
        .flatMap((tab) => {
          const personasList = tab.multiple
            ? personas[tab.key] || []
            : [personas[tab.key] || buildEmptyPersona()];

          return personasList.map((persona) => {
            const hasData = Object.values(persona || {}).some((value) => {
              if (typeof value === "string") {
                return value.trim() !== "";
              }
              return value != null && value !== "";
            });

            if (!hasData) return null;

            return {
              Rol: tab.rolId,
              RolDescripcion: tab.label,
              NombreCompleto: persona.nombreCompleto || null,
              DocumentoIdentidad: persona.documentoIdentidad || null,
              FechaNacimiento: persona.fechaNacimiento || null,
              LicenciaConducir: persona.licenciaConducir || null,
              Categoria: persona.categoria || null,
              CategoriaLicencia: persona.categoria || null,
              Celular1: persona.celular || null,
              Celular01: persona.celular || null,
              CompaniaId: toNumberOrNull(persona.companiaId),
              Celular2: null,
              Celular02: null,
              Diagnostico: persona.diagnostico || null,
              CentroMedico: persona.centroMedico || null,
              Placa: persona.placa || null,
            };
          });
        })
        .filter(Boolean);


      const documentosPayload = documentos.map((doc) => ({
        Nombre: doc.name,
        Tamano: doc.size,
        Tipo: doc.type || null,
      }));

      const movimientosPayload = movimientos.map((mov) => ({
        Fecha: mov.timestamp || mov.fecha,
        FechaMostrar: mov.fecha,
        Gestion: mov.gestion,
        Descripcion: mov.descripcion || null,
        ProximoPaso: toDateOnly(mov.proximoPaso),
        ComercialSiniestroId: toNumberOrNull(mov.comercialSiniestroId),
      }));

      const situacionSeleccionada = toNumberOrNull(form.situacionEventoId);

      const payload = {
        PolizaId: Number(form.polizaId),
        NroSec: form.nroSec || null,
        Emision: toDateOnly(form.emision),
        EjecutivoId: toNumberOrNull(form.ejecutivoId),
        NroSiniestroCompania: form.nroSiniestroCompania || null,
        ContratanteNombre: form.contratanteNombre || null,
        NumeroDeclaracion: form.numeroDeclaracion || null,
        DeclaraBrokerFecha: toDateOnly(form.declaraBrokerFecha),
        ContactoDeclarante: form.contactoDeclarante || null,
        FechaAvisoCorredor: toDateOnly(form.fechaAvisoCorredor),
        FechaAvisoAseguradora: toDateOnly(form.fechaAvisoAseguradora),
        FechaDocCompletaSinAjustador: toDateOnly(
          form.fechaDocCompletaSinAjustador
        ),
        FechaDocCompletaConAjustador: toDateOnly(
          form.fechaDocCompletaConAjustador
        ),
        FechaConsentimientoAseguradora: toDateOnly(
          form.fechaConsentimientoAseguradora
        ),
        FechaPagoSiniestro: toDateOnly(form.fechaPagoSiniestro),
        EmailContacto: form.emailContacto || null,
        Celular1: form.celular1 || form.ContactoAseguradoRyC || null,
        Celular01: form.celular1 || form.ContactoAseguradoRyC || null,
        Celular2: form.celular2 || null,
        Celular02: form.celular2 || null,
        Telefono: form.telefono || null,
        emailRyC: form.emailRyC || null,
        ContactoAseguradoRyC: form.ContactoAseguradoRyC || null,
        PersonaDeclarante: form.personaDeclarante || null,
        FechaReporte: toDateOnly(form.fechaReporte),
        HoraReporte: toTimeValue(form.horaReporte),
        FechaSiniestro: toDateOnly(form.fechaSiniestro),
        HoraSiniestro: toTimeValue(form.horaSiniestro),
        Localidad: form.localidad || null,
        LugarSiniestro: form.lugarSiniestro || null,
        Gravedad: form.gravedad || null,
        VehiculoPlaca: form.vehiculoPlaca || null,
        Ramo: form.ramo || null,
        EjecutivoCia: form.ejecutivoCia || null,
        CausalId: toNumberOrNull(form.causalId),
        AlcoholemiaId: toNumberOrNull(form.alcoholemiaId),
        Cantidadalcoholemia: toDecimalOrNull(form.cantidadAlcoholemia),
        FechaDenuncia: toDateOnly(form.fechaDenuncia),
        ComisariaId: toNumberOrNull(form.comisariaId),
        NroDenuncia: form.nroDenuncia || null,
        TipoDenuncia: form.tipoDenuncia || null,
        AjustadorNombre: form.ajustadorNombre || null,
        AjustadorEmail: form.ajustadorEmail || null,
        AjustadorTelefono: form.ajustadorTelefono || null,
        TallerId: toNumberOrNull(form.tallerId),
        AsesorReparacion: form.asesorReparacion || null,
        ContactoReparacion: form.contactoReparacion || null,
        EmailAsesorReparacion: form.emailAsesorReparacion || null,
        MontoAprobado: toDecimalOrNull(form.montoAprobado),
        MonedaMontoAprobado: form.monedaMontoAprobado || null,
        MonedaDeducibleAplicado: form.monedaDeducibleAplicado || null,
        FechaSalidaUnidad: toDateOnly(form.fechaSalidaUnidad),
        ObservacionesReparacion: form.observacionesReparacion || null,
        ImporteSiniestro: toDecimalOrNull(form.importeSiniestro),
        DeducibleMonto: toDecimalOrNull(form.deducibleMonto),
        DeducibleDescripcion: form.deducibleDescripcion || null,
        Beneficiario: form.beneficiario || null,
        FechaPagoIndemnizacion: toDateOnly(form.fechaPagoIndemnizacion),
        ComentarioAviso: form.comentarioAviso || null,
        ComentarioDenuncia: form.comentarioDenuncia || null,
        EstadoSiniestroId: toNumberOrNull(form.estadoSiniestroId),
        FechaDatosTramite: toDateOnly(form.fechaDatosTramite),
        SituacionId: situacionSeleccionada,
        SituacionEventoId: situacionSeleccionada,
        Observaciones: form.observaciones || null,
        Documentos: documentosPayload,
        ListaDocumentos: documentosLista,
        Seguimientos: movimientosPayload,
        PersonasInvolucradas: participantesPayload,
      };
      const formData = new FormData();
      formData.append("Registro", JSON.stringify(payload));
      documentos.forEach((doc) => {
        if (doc.file) {
          formData.append("Archivos", doc.file, doc.name);
        }
      });

      if (mode === "edit") {
        await ApiService.put(
          `/Siniestro/Actualizar/${siniestroId || form.siniestroId || ""}`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
      } else {
        await ApiService.post("/Siniestro/Crear", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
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
                    Número de siniestro compañía <span className="text-red-500">*</span>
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
                    Ejecutivo asignado
                  </label>
                  <input
                    type="text"
                    name="ejecutivoCia"
                    value={form.ejecutivoCia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el ejecutivo asignado"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha del siniestro <span className="text-red-500">*</span>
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
                    Hora del siniestro <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    name="horaSiniestro"
                    value={form.horaSiniestro}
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
                    Correo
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
                    Contacto declarante
                  </label>
                  <input
                    type="text"
                    name="contactoDeclarante"
                    value={form.contactoDeclarante}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de contacto del asegurado"
                  />
                </div>                
                {mode === "edit" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-600">
                      Estado del siniestro
                    </label>
                    <select
                      name="estadoSiniestroId"
                      value={form.estadoSiniestroId}
                      onChange={handleChange}
                      className="form-select mt-1 w-full"
                      disabled={estadosLoading && !estadoOptionsNormalized.length}
                    >
                      <option value="">
                        {estadosLoading
                          ? "Cargando estados..."
                          : "Seleccione un estado"}
                      </option>
                      {estadoOptionsNormalized.map((estado) => (
                        <option key={estado.id} value={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Responsables y contacto
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Asegurado
                  </label>
                  <input
                    type="text"
                    name="personaDeclarante"
                    value={form.personaDeclarante}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el nombre del asegurado"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Ejecutivo comercial
                  </label>
                  <select
                    name="ejecutivoId"
                    value={form.ejecutivoId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={
                      ejecutivosComercialesLoading &&
                      !ejecutivosComercialesOptions.length
                    }
                  >
                    <option value="">
                      {ejecutivosComercialesLoading
                        ? "Cargando ejecutivos..."
                        : "Seleccione un ejecutivo comercial"}
                    </option>
                    {ejecutivosComercialesOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Contacto Asegurado
                  </label>
                  <input
                    type="text"
                    name="ContactoAseguradoRyC"
                    value={form.ContactoAseguradoRyC}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese el número de contacto"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Email
                  </label>
                  <input
                    type="text"
                    name="emailRyC"
                    value={form.emailRyC}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese email"
                  />
                </div>
              </div>
            </section>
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
              />
            )}
            {!isTransportes && <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Detalles del siniestro
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Localidad <span className="text-red-500">*</span>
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
                    Lugar del siniestro <span className="text-red-500">*</span>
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
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-sm font-medium text-slate-600">
                      Causal
                    </label>
                    <button
                      type="button"
                      onClick={() => setCreateCausalModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] transition hover:text-[#176d7a]"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Nueva causal
                    </button>
                  </div>
                  <select
                    name="causalId"
                    value={form.causalId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={causalesLoading && !causalOptions.length}
                  >
                    <option value="">
                      {causalesLoading
                        ? "Cargando causales..."
                        : "Seleccione una causal"}
                    </option>
                    {causalOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-sm font-medium text-slate-600">
                      Placa del vehículo
                    </label>
                    {polizaIdNumber > 0 && (
                      <button
                        type="button"
                        onClick={() => setVehicularUnidadesModalOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] transition hover:text-[#176d7a]"
                      >
                        <PlusIcon className="h-4 w-4" />
                        Registrar nueva unidad
                      </button>
                    )}
                  </div>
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
                  {polizaIdNumber <= 0 && (
                    <p className="mt-1 text-xs text-amber-500">
                      Debe seleccionar una póliza válida para registrar nuevas unidades.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Gravedad
                  </label>
                  <select
                    name="gravedad"
                    value={form.gravedad}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                  >
                    <option value="">Seleccione una gravedad</option>
                    <option value="leve">Leve</option>
                    <option value="moderado">Moderado</option>
                    <option value="grave">Grave</option>
                    <option value="con subsecuente muerte">Con subsecuente muerte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Denuncia
                  </label>
                  <select
                    name="tipoDenuncia"
                    value={form.tipoDenuncia}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                  >
                    <option value="">Seleccione una opción</option>
                    <option value="corresponde">Corresponde</option>
                    <option value="exoneracion">Exoneración</option>
                    <option value="no_realizada">No se realizó</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Comisaría
                  </label>
                  <input
                    type="text"
                    name="comisariaBusqueda"
                    value={comisariaQuery}
                    onChange={(e) => handleComisariaChange(e.target.value)}
                    list="comisaria-suggestions"
                    className="form-input mt-1 w-full"
                    placeholder={
                      comisariasLoading
                        ? "Buscando comisarías..."
                        : "Escriba para buscar la comisaría"
                    }
                    autoComplete="off"
                    disabled={comisariasLoading && !comisariaOptions.length}
                  />
                  <datalist id="comisaria-suggestions">
                    {comisariaOptions.map((option) => (
                      <option
                        key={option.id}
                        value={`${option.nombre} (${option.id})`}
                      >
                        {option.nombre}
                      </option>
                    ))}
                  </datalist>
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
                    Fecha de denuncia
                  </label>
                  <input
                    type="date"
                    name="fechaDenuncia"
                    value={form.fechaDenuncia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Comentario
                  </label>
                  <select
                    name="comentarioDenuncia"
                    value={form.comentarioDenuncia}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                  >
                    <option value="">Seleccione una opción</option>
                    <option value="dentro_4_horas">Dentro de las primeras 4 horas</option>
                    <option value="posterior_4_horas">Posterior a las 4 horas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Alcoholemia
                  </label>
                  <select
                    name="alcoholemiaId"
                    value={form.alcoholemiaId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={alcoholemiasLoading && !alcoholemiaOptions.length}
                  >
                    <option value="">
                      {alcoholemiasLoading
                        ? "Cargando alcoholemias..."
                        : "Seleccione una opción"}
                    </option>
                    {alcoholemiaOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Cantidad de alcohol
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="cantidadAlcoholemia"
                    value={form.cantidadAlcoholemia}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese la cantidad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Comentario
                  </label>
                  <input
                    type="text"
                    name="comentarioAviso"
                    value={form.comentarioAviso}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                    placeholder="Ingrese un comentario"
                  />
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
                {/* <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Taller
                  </label>
                  <select
                    name="tallerId"
                    value={form.tallerId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={talleresLoading && !tallerOptions.length}
                  >
                    <option value="">
                      {talleresLoading
                        ? "Cargando talleres..."
                        : "Seleccione un taller"}
                    </option>
                    {tallerOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Importe del siniestro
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
                    Consentimiento de aseguradora
                  </label>
                  <input
                    type="date"
                    name="fechaConsentimientoAseguradora"
                    value={form.fechaConsentimientoAseguradora}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Fecha de pago del siniestro
                  </label>
                  <input
                    type="date"
                    name="fechaPagoSiniestro"
                    value={form.fechaPagoSiniestro}
                    onChange={handleChange}
                    className="form-input mt-1 w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600">
                    Situación
                  </label>
                  <select
                    name="situacionEventoId"
                    value={form.situacionEventoId}
                    onChange={handleChange}
                    className="form-select mt-1 w-full"
                    disabled={situacionesLoading && !situacionOptions.length}
                  >
                    <option value="">
                      {situacionesLoading
                        ? "Cargando situaciones..."
                        : "Seleccione una situación"}
                    </option>
                    {situacionOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.nombre}
                      </option>
                    ))}
                  </select>
                </div> */}
              </div>
            </section>}

            <section>
              <div className="mb-4 flex flex-col gap-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100">
                  Personas involucradas
                </h3>
                <p className="text-sm text-slate-500">
                  Complete la información de conductor, copiloto, lesionados y terceros vinculados al siniestro.
                </p>
              </div>
              <PersonaTabs
                personas={personas}
                onPersonaChange={handlePersonaChange}
                onPersonaAdd={handlePersonaAdd}
                onPersonaRemove={handlePersonaRemove}
                companiasOptions={companias}
                companiasLoading={companiasLoading}
              />
            </section>

            {!isTransportes && (
              <section>
                <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                  Detalles de la reparación
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-sm font-medium text-slate-600">Taller</label>
                      <button
                        type="button"
                        onClick={() => setCreateTallerModalOpen(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] transition hover:text-[#176d7a]"
                      >
                        <PlusIcon className="h-4 w-4" />
                        Nuevo taller
                      </button>
                    </div>
                    <select
                      name="tallerId"
                      value={form.tallerId}
                      onChange={handleChange}
                      className="form-select mt-1 w-full"
                      disabled={talleresLoading && !tallerOptions.length}
                    >
                      <option value="">
                        {talleresLoading ? "Cargando talleres..." : "Seleccione un taller"}
                      </option>
                      {tallerOptions.map((option) => (
                        <option key={option.id} value={option.id}>{option.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-600">Asesor</label><input type="text" name="asesorReparacion" value={form.asesorReparacion || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
                  <div><label className="block text-sm font-medium text-slate-600">Contacto</label><input type="text" name="contactoReparacion" value={form.contactoReparacion || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
                  <div><label className="block text-sm font-medium text-slate-600">Email Asesor</label><input type="text" name="emailAsesorReparacion" value={form.emailAsesorReparacion || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
                  {/* <div>
                    <label className="block text-sm font-medium text-slate-600">Monto aprobado</label>
                    <input type="number" step="0.01" name="montoAprobado" value={form.montoAprobado || ""} onChange={handleChange} className="form-input mt-1 w-full" />
                  </div> */}
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Monto aprobado</label>
                    <div className="mt-1 flex rounded-md shadow-sm">
                      {/* Selector de Moneda */}
                      <select name="monedaMontoAprobado" value={form.monedaMontoAprobado || "S/."} onChange={handleChange}
                        className="rounded-l-md border-none bg-slate-50 py-2 pl-3 pr-8 text-sm text-slate-600 focus:ring-0 focus:outline-none cursor-pointer font-medium appearance-none">
                        <option value="S/.">S/.</option>
                        <option value="$">$</option>
                      </select>

                      {/* Input de Monto */}
                      <input type="number" step="0.01" name="montoAprobado" value={form.montoAprobado || ""} onChange={handleChange} 
                        className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="0.00"/>
                    </div>
                  </div>
                  {/* <div>
                    <label className="block text-sm font-medium text-slate-600">Deducible aplicado</label>
                    <input type="text" name="deducibleDescripcion" value={form.deducibleDescripcion} onChange={handleChange} className="form-input mt-1 w-full" />
                  </div> */}
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Deducible aplicado</label>
                    <div className="flex rounded-md border border-slate-300 shadow-sm transition-all focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500">
                      {/* Selector de Moneda */}
                      <select name="monedaDeducibleAplicado" value={form.monedaDeducibleAplicado || "S/."} onChange={handleChange}
                        className="rounded-l-md border-none bg-slate-50 py-2 pl-3 pr-8 text-sm text-slate-600 focus:ring-0 focus:outline-none cursor-pointer font-medium appearance-none">
                        <option value="S/.">S/.</option>
                        <option value="$">$</option>
                      </select>

                      {/* Input de Descripción / Monto */}
                      <input type="text" name="deducibleDescripcion" value={form.deducibleDescripcion || ""} onChange={handleChange}
                        className="block w-full border-none rounded-r-md py-2 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:ring-0 focus:outline-none"
                        placeholder="0.00 o descripción"/>
                    </div>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-600">Monto de deducible</label><input type="number" step="0.01" name="deducibleMonto" value={form.deducibleMonto} onChange={handleChange} className="form-input mt-1 w-full" /></div>
                  <div><label className="block text-sm font-medium text-slate-600">Fecha de salida de la unidad</label><input type="date" name="fechaSalidaUnidad" value={form.fechaSalidaUnidad || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-600">Observaciones</label><textarea rows={3} name="observacionesReparacion" value={form.observacionesReparacion || ""} onChange={handleChange} className="form-textarea mt-1 w-full" /></div>
                </div>
              </section>
            )}

            <section>
              <DocumentListManager
                items={documentosLista}
                draft={documentoListaDraft}
                onDraftChange={setDocumentoListaDraft}
                onAdd={handleAddDocumentoLista}
                onEdit={handleEditDocumentoLista}
              />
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

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Documentos del siniestro
              </h3>
              <DocumentUploader
                documentos={documentos}
                onAdd={handleDocumentAdd}
                onRemove={handleDocumentRemove}
              />
            </section>

            <section>
              <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                Bitácora de movimientos
              </h3>
              <MovementLogEditor
                movimientos={movimientos}
                draft={movimientoDraft}
                onDraftChange={handleMovimientoDraftChange}
                onAddMovimiento={handleAddMovimiento}
                onRemoveMovimiento={handleRemoveMovimiento}
                error={movimientoError}
                comercialesOptions={comercialesSiniestrosOptions}
                comercialesLoading={comercialesSiniestrosLoading}
              />
            </section>

            {!isTransportes && (
              <section>
                <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
                  Estado del siniestro
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Estado del Siniestro</label>
                    <select
                      name="estadoSiniestroId"
                      value={form.estadoSiniestroId}
                      onChange={handleChange}
                      className="form-select mt-1 w-full"
                      disabled={estadosLoading && !estadoOptionsNormalized.length}
                    >
                      <option value="">
                        {estadosLoading ? "Cargando estados..." : "Seleccione un estado"}
                      </option>
                      {estadoOptionsNormalized.map((estado) => (
                        <option key={estado.id} value={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Fecha</label>
                    <input
                      type="date"
                      name="fechaDatosTramite"
                      value={form.fechaDatosTramite || ""}
                      onChange={handleChange}
                      className="form-input mt-1 w-full"
                    />
                  </div>
                  {/* <div>
                    <label className="block text-sm font-medium text-slate-600">Situación</label>
                    <select
                      name="situacionEventoId"
                      value={form.situacionEventoId}
                      onChange={handleChange}
                      className="form-select mt-1 w-full"
                      disabled={situacionesLoading && !situacionOptions.length}
                    >
                      <option value="">
                        {situacionesLoading ? "Cargando situaciones..." : "Seleccione una situación"}
                      </option>
                      {situacionOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.nombre}
                        </option>
                      ))}
                    </select>
                  </div> */}
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Importe del siniestro</label>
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
                    <label className="block text-sm font-medium text-slate-600">Deducible aplicado</label>
                    <input
                      type="text"
                      name="deducibleDescripcion"
                      value={form.deducibleDescripcion}
                      onChange={handleChange}
                      className="form-input mt-1 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Beneficiario</label>
                    <input
                      type="text"
                      name="beneficiario"
                      value={form.beneficiario || ""}
                      onChange={handleChange}
                      className="form-input mt-1 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600">Fecha de pago de indemnización</label>
                    <input
                      type="date"
                      name="fechaPagoIndemnizacion"
                      value={form.fechaPagoIndemnizacion || ""}
                      onChange={handleChange}
                      className="form-input mt-1 w-full"
                    />
                  </div>
                </div>
              </section>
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
