import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon,ArrowPathIcon } from "@heroicons/react/24/outline";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/api";
import CreateSiniestroWizard from "./CreateWizard_1";
import { toDateTimeValue } from "./utils";

const toDateOnly = (value) => {
  const iso = toDateTimeValue(value);
  return iso ? iso.substring(0, 10) : "";
};

const toTimeValue = (value) => {
  if (!value) return "";
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed.slice(0, 5);
  }
  return trimmed;
};

const extractData = (response) => {
  if (response?.data?.data) return response.data.data;
  if (response?.data) return response.data;
  return response;
};

const extractArray = (response) => {
  const data = extractData(response);
  return Array.isArray(data) ? data : [];
};

const buildOptions = (items, idKeys = [], labelKeys = []) => {
  return (Array.isArray(items) ? items : [])
    .map((item) => {
      const id = idKeys
        .map((key) => item?.[key])
        .find((val) => val !== undefined && val !== null);
      const label =
        labelKeys
          .map((key) => item?.[key])
          .find((val) => val !== undefined && val !== null) ?? id;

      if (id === undefined || id === null) return null;
      return { id: id.toString(), label: label?.toString() ?? "" };
    })
    .filter(Boolean);
};

const mapPersonasForWizard = (personas) => {
  const basePersona = {
    nombreCompleto: "",
    documentoIdentidad: "",
    fechaNacimiento: "",
    licenciaConducir: "",
    categoria: "",
    celular: "",
    diagnostico: "",
    centroMedico: "",
    placa: "",
  };

  const normalizePersona = (persona) => ({
    ...basePersona,
    nombreCompleto: persona?.nombresCompletos ?? persona?.nombreCompleto ?? "",
    documentoIdentidad: persona?.documentoIdentidad ?? "",
    fechaNacimiento: toDateOnly(persona?.fechaNacimiento),
    licenciaConducir: persona?.licenciaConducir ?? "",
    categoria: persona?.categoriaLicencia ?? persona?.categoria ?? "",
    celular: persona?.celular01 ?? persona?.celular1 ?? "",
    diagnostico: persona?.diagnostico ?? "",
    centroMedico: persona?.centroMedico ?? "",
    placa: persona?.placa ?? "",
  });

  const list = Array.isArray(personas) ? personas : [];
  const firstByRole = (rol) => list.find((item) => Number(item?.rolPersonaId) === rol);
  const allByRole = (rol) =>
    list
      .filter((item) => Number(item?.rolPersonaId) === rol)
      .map(normalizePersona);

  return {
    conductor: normalizePersona(firstByRole(1)),
    copiloto: normalizePersona(firstByRole(2)),
    lesionados: allByRole(3).length > 0 ? allByRole(3) : [basePersona],
    terceros: allByRole(4).length > 0 ? allByRole(4) : [basePersona],
  };
};

const mapDetalleToWizardInitialData = (detalle) => ({
  siniestroId: detalle.siniestroId,
  polizaId: detalle.polizaId ? String(detalle.polizaId) : "",
  polizaNumero: detalle.numeroPoliza ?? "",
  nroSec: detalle.nroSec ?? "",
  emision: toDateOnly(detalle.emision),
  ejecutivoId: detalle.ejecutivoId ? String(detalle.ejecutivoId) : "",
  nroSiniestroCompania: detalle.nroSiniestroCompania ?? "",
  personaDeclarante: detalle.personaDeclarante ?? "",
  contratanteNombre: detalle.contratanteNombre ?? "",
  contactoDeclarante: detalle.contactoDeclarante ?? "",
  declaraBrokerFecha: toDateOnly(detalle.declaraBrokerFecha),
  fechaAvisoCorredor: toDateOnly(detalle.fechaAvisoCorredor),
  fechaAvisoAseguradora: toDateOnly(detalle.fechaAvisoAseguradora),
  fechaDocCompletaSinAjustador: toDateOnly(detalle.fechaDocCompletaSinAjustador),
  fechaDocCompletaConAjustador: toDateOnly(detalle.fechaDocCompletaConAjustador),
  fechaConsentimientoAseguradora: toDateOnly(detalle.fechaConsentimientoAseguradora),
  fechaPagoSiniestro: toDateOnly(detalle.fechaPagoSiniestro),
  emailContacto: detalle.emailContacto ?? "",
  celular1: detalle.celular01 ?? detalle.celular1 ?? "",
  celular2: detalle.celular02 ?? detalle.celular2 ?? "",
  telefono: detalle.telefono ?? "",
  ContactoAseguradoRyC:
    detalle.contactoAseguradoRyC ??
    detalle.ContactoAseguradoRyC ??
    detalle.celular01 ??
    detalle.celular1 ??
    "",
  emailRyC: detalle.emailRyC ?? detalle.EmailRyC ?? "",
  fechaReporte: toDateOnly(detalle.fechaReporte),
  horaReporte: toTimeValue(detalle.horaReporte),
  fechaSiniestro: toDateOnly(detalle.fechaSiniestro),
  horaSiniestro: toTimeValue(detalle.horaSiniestro),
  vehiculoPlaca: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  localidad: detalle.localidad ?? "",
  lugarSiniestro: detalle.lugarSiniestro ?? "",
  gravedad: detalle.gravedad ?? detalle.Gravedad ?? "",
  ramo: detalle.ramo ?? "",
  ejecutivoCia: detalle.ejecutivoCia ?? "",
  causalId: detalle.causalId ? String(detalle.causalId) : "",
  comisariaId: detalle.comisariaId ? String(detalle.comisariaId) : "",
  tipoDenuncia: detalle.tipoDenuncia ?? "",
  nroDenuncia: detalle.nroDenuncia ?? "",
  tipoDenuncia: detalle.tipoDenuncia ?? "",
  alcoholemiaId: detalle.alcoholemiaId ?? "",
  cantidadAlcohol: detalle.cantidadAlcohol ?? detalle.cantidadAlcoholemia ?? "",
  fechaDenuncia: toDateOnly(detalle.fechaDenuncia),
  placa: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  tallerId: detalle.tallerId ?? "",
  asesorReparacion: detalle.asesorReparacion ?? detalle.AsesorReparacion ?? "",
  contactoReparacion:
    detalle.contactoReparacion ?? detalle.ContactoReparacion ?? "",
  emailAsesorReparacion:
    detalle.emailAsesorReparacion ?? detalle.EmailAsesorReparacion ?? "",
  montoAprobado: detalle.montoAprobado ?? detalle.MontoAprobado ?? "",
  monedaMontoAprobado:
    detalle.monedaMontoAprobado ?? detalle.MonedaMontoAprobado ?? "S/.",
  monedaDeducibleAplicado:
    detalle.monedaDeducibleAplicado ??
    detalle.MonedaDeducibleAplicado ??
    "S/.",
  fechaSalidaUnidad: toDateOnly(detalle.fechaSalidaUnidad),
  observacionesReparacion:
    detalle.observacionesReparacion ?? detalle.ObservacionesReparacion ?? "",
  fechaDatosTramite: toDateOnly(detalle.fechaDatosTramite),
  ajustadorNombre: detalle.ajustadorNombre ?? "",
  ajustadorEmail: detalle.ajustadorEmail ?? "",
  ajustadorTelefono: detalle.ajustadorTelefono ?? "",
  alcoholemiaId: detalle.alcoholemiaId ? String(detalle.alcoholemiaId) : "",
  cantidadAlcoholemia: detalle.cantidadAlcoholemia ?? detalle.cantidadAlcohol ?? "",
  fechaDenuncia: toDateOnly(detalle.fechaDenuncia),
  importeSiniestro: detalle.importeSiniestro ?? "",
  deducibleMonto: detalle.deducibleMonto ?? "",
  deducibleDescripcion: detalle.deducibleDescripcion ?? "",
  beneficiario: detalle.beneficiario ?? "",
  fechaPagoIndemnizacion: toDateOnly(detalle.fechaPagoIndemnizacion),
  comentarioAviso: detalle.comentarioAviso ?? "",
  comentarioDenuncia: detalle.comentarioDenuncia ?? "",
  estadoSiniestroId: detalle.estadoSiniestroId ?? "",
  situacionEventoId: detalle.situacionEventoId ?? detalle.situacionId ?? "",
  observaciones: detalle.observaciones ?? "",
  documentos: (Array.isArray(detalle.documentos) ? detalle.documentos : []).map((doc) => ({
    id: `existing-${doc.siniestroDocumentoId ?? doc.nombreArchivo}`,
    name: doc.nombreArchivo ?? "Documento",
    size: doc.pesoBytes ?? 0,
    type: doc.extension ?? "",
    url: doc.rutaStorage ?? null,
    siniestroDocumentoId: doc.siniestroDocumentoId,
  })),
  listaDocumentos: (Array.isArray(detalle.listaDocumentos) ? detalle.listaDocumentos : []).map(
    (item) => ({
      documento: item.documento ?? "",
      fechaRecepcion: toDateOnly(item.fechaRecepcion),
      fechaEnvio: toDateOnly(item.fechaEnvio),
      siniestroListaDocumentoId: item.siniestroListaDocumentoId,
    })
  ),
  seguimientos: (Array.isArray(detalle.seguimientos) ? detalle.seguimientos : []).map((item) => ({
    id: item.siniestroSeguimientoId,
    fecha: item.fecha,
    timestamp: item.fecha,
    gestion: item.gestion ?? "",
    descripcion: item.acciones ?? item.descripcion ?? "",
    responsable: item.responsable ?? "",
    proximoPaso: toDateOnly(item.proximoPasoFecha),
    proximoPasoFecha: item.proximoPasoFecha,
  })),
  personasInvolucradas: mapPersonasForWizard(detalle.personasInvolucradas),
});



export default function EditSiniestro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detalle, setDetalle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [estadoOpciones, setEstadoOpciones] = useState([]);
  const [causalOptions , setCausalOpciones] = useState([]);
  const [comisariaOptions, setComisariaOpciones] = useState([]);
  const [situacionOptions, setSituacionOpciones] = useState([]);
  const [alcoholemiaOptions, setAlcoholemiaOpciones] = useState([]);
  const [saving, setSaving] = useState(false);


  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [
          detalleResponse,
          estadosResponse,
          causalesResponse,
          comisariasResponse,
          situacionesResponse,
          alcoholemiasResponse,
        ] = await Promise.all([
          ApiService.get(`/Siniestro/${id}`),
          ApiService.get("/SiniestroEstado/Obtener"),
          ApiService.get("/SiniestroCausal"),
          ApiService.get("/SiniestroComisaria"),
          ApiService.get("/SiniestroSituacion"),
          ApiService.get("/SiniestroAlcoholemia"),
        ]);
        
        const detalleData = extractData(detalleResponse);
        setDetalle(detalleData);
        setForm(mapDetalleToWizardInitialData(detalleData));
        setEstadoOpciones(extractArray(estadosResponse));
        setCausalOpciones(extractArray(causalesResponse));
        setComisariaOpciones(extractArray(comisariasResponse));
        setSituacionOpciones(extractArray(situacionesResponse));
        setAlcoholemiaOpciones(extractArray(alcoholemiasResponse));
      } catch (err) {
        if (!mounted) return;
        console.error("Error cargando detalle de siniestro", err);
        setError(
          err?.response?.data?.message ||
            "No se pudo cargar la información del siniestro."
        );
      }
      if (mounted) {
        setLoading(false);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [id]);


const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const estadoLabel = useMemo(() => {
    const current = estadoOpciones.find(
      (estado) =>
        (estado.estadoSiniestroId ?? estado.id ?? estado.Id ?? estado.codigo ?? "")
          .toString() === (form?.estadoSiniestroId ?? "").toString()
    );
    return current?.nombre || current?.descripcion || current?.label || "";
  });

  const polizaFromDetalle = useMemo(() => {
    if (!detalle) return null;
    return {
      polizaId: detalle.polizaId,
      id: detalle.polizaId,
      numeroPoliza: detalle.numeroPoliza,
      numero: detalle.numeroPoliza,
      contratante: detalle.contratanteNombre,
      cliente: detalle.contratanteNombre,
      ramo: detalle.ramo,
      ramoNombre: detalle.ramo,
      siguienteNroSec: detalle.nroSec,
      emision: detalle.emision,
      ejecutivoId: detalle.ejecutivoId,
      trabajadorId: detalle.ejecutivoId,
    };
  }, [detalle]);

  const initialData = useMemo(
    () => mapDetalleToWizardInitialData(detalle || {}),
    [detalle]
  );


  const toDateOrNull = (value) =>
    value && value.trim() !== "" ? toDateOnly(value) : null;



  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        SiniestroId: Number(id),

        PolizaId: toNumberOrNull(form.polizaId),
        NroSec: form.nroSec || null,

        Emision: toDateOrNull(form.emision),

        EjecutivoId: toNumberOrNull(form.ejecutivoId),
        NroSiniestroCompania: form.nroSiniestroCompania || null,
        PersonaDeclarante: form.personaDeclarante || null,
        ContratanteNombre: form.contratanteNombre || null,

        DeclaraBrokerFecha: toDateOrNull(form.declaraBrokerFecha),
        FechaAvisoCorredor: toDateOrNull(form.fechaAvisoCorredor),
        FechaAvisoAseguradora: toDateOrNull(form.fechaAvisoAseguradora),

        FechaDocCompletaSinAjustador: toDateOrNull(form.fechaDocCompletaSinAjustador),
        FechaDocCompletaConAjustador: toDateOrNull(form.fechaDocCompletaConAjustador),
        FechaConsentimientoAseguradora: toDateOrNull(form.fechaConsentimientoAseguradora),
        FechaPagoSiniestro: toDateOrNull(form.fechaPagoSiniestro),

        EmailContacto: form.emailContacto || null,

        Celular01: form.celular1 || null,
        Celular02: form.celular2 || null,
        Telefono: form.telefono || null,

        FechaReporte: toDateOrNull(form.fechaReporte),
        HoraReporte: form.horaReporte ? `${form.horaReporte}:00` : null,

        FechaSiniestro: toDateOrNull(form.fechaSiniestro),
        HoraSiniestro: form.horaSiniestro ? `${form.horaSiniestro}:00` : null,

        Localidad: form.localidad || null,
        LugarSiniestro: form.lugarSiniestro || null,
        VehiculoPlaca: form.placa || null,

        Ramo: form.ramo || null,
        EjecutivoCia: form.ejecutivoCia || null,

        CausalId: toNumberOrNull(form.causalId),
        AlcoholemiaId: toNumberOrNull(form.alcoholemiaId),
        Cantidadalcoholemia: toDecimalOrNull(form.cantidadAlcohol),

        FechaDenuncia: toDateOrNull(form.fechaDenuncia),
        ComisariaId: toNumberOrNull(form.comisariaId),
        NroDenuncia: form.nroDenuncia || null,
        TipoDenuncia: form.tipoDenuncia || null,
        TallerId: toNumberOrNull(form.tallerId),

        AjustadorNombre: form.ajustadorNombre || null,
        AjustadorEmail: form.ajustadorEmail || null,
        AjustadorTelefono: form.ajustadorTelefono || null,

        ImporteSiniestro: toDecimalOrNull(form.importeSiniestro),
        DeducibleMonto: toDecimalOrNull(form.deducibleMonto),
        DeducibleDescripcion: form.deducibleDescripcion || null,
        Beneficiario: form.beneficiario || null,
        FechaPagoIndemnizacion: toDateOrNull(form.fechaPagoIndemnizacion),
        ComentarioAviso: form.comentarioAviso || null,
        ComentarioDenuncia: form.comentarioDenuncia || null,

        EstadoSiniestroId: toNumberOrNull(form.estadoSiniestroId),
        SituacionEventoId: toNumberOrNull(form.situacionEventoId),

        Observaciones: form.observaciones || null,
      };


      await ApiService.put(`/Siniestro/Actualizar/${id}`, payload);
      navigate("/siniestro/lista");
    } catch (err) {
      console.error("Error actualizando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo actualizar el siniestro. Intente nuevamente"
      );
    }
    setSaving(false);
  };

  const handleCancel = () => navigate(-1);

  if (loading) {
    return (
      <div className="flex h-full flex-col gap-4 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
        <div className="flex items-center gap-3 text-[#1e8b9c]">
          <ArrowPathIcon className="h-5 w-5 animate-spin" />
          <p className="text-sm font-semibold">Cargando información del siniestro...</p>
        </div>
        <div className="space-y-4 animate-pulse">
          <div className="h-6 w-52 rounded bg-slate-200" />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
            <div className="h-10 rounded bg-slate-100" />
          </div>
          <div className="h-40 rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (error || !detalle) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl bg-white p-6 text-center shadow-lg dark:bg-gray-900">
        <p className="text-sm text-rose-600">{error || "No se encontró el siniestro."}</p>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="h-5 w-5" /> Volver
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-900 lg:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-[#1e8b9c]">
            Edición de siniestro
          </p>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
            Detalle #{detalle?.siniestroId}
          </h2>
          {estadoLabel && (
            <p className="mt-1 text-sm text-slate-500">
              Estado actual: <span className="font-semibold text-slate-700">{estadoLabel}</span>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            onClick={handleCancel}
          >
            <ArrowLeftIcon className="h-5 w-5" /> Volver
          </button>
          <button
            type="submit"
            form="edit-siniestro-form"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-[#187483] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving && <ArrowPathIcon className="h-4 w-4 animate-spin" />} Guardar cambios
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form
        id="edit-siniestro-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-8 overflow-auto"
      >
        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Información general</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600">Número siniestro compañía</label>
              <input
                type="text"
                name="nroSiniestroCompania"
                value={form?.nroSiniestroCompania || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Número declaración</label>
              <input
                type="text"
                name="personaDeclarante"
                value={form?.personaDeclarante || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Contratante</label>
              <input
                type="text"
                name="contratanteNombre"
                value={form?.contratanteNombre || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Nro. sec</label>
              <input
                type="text"
                name="nroSec"
                value={form?.nroSec || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Ejecutivo</label>
              <input
                type="text"
                name="ejecutivoId"
                value={form?.ejecutivoId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Ramo</label>
              <input
                type="text"
                name="ramo"
                value={form?.ramo || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Ejecutivo compañía</label>
              <input
                type="text"
                name="ejecutivoCia"
                value={form?.ejecutivoCia || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Placa</label>
              <input
                type="text"
                name="placa"
                value={form?.placa || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Estado</label>
              <select
                name="estadoSiniestroId"
                value={form?.estadoSiniestroId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              >
                <option value="">Seleccione</option>
                {estadoOpciones.map((estado) => {
                  const value =
                    estado.estadoSiniestroId ?? estado.id ?? estado.Id ?? estado.codigo;
                  const label = estado.nombre || estado.descripcion || estado.label;
                  return (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Fechas y horas</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600">Emisión</label>
              <input
                type="date"
                name="emision"
                value={form?.emision || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Declara broker</label>
              <input
                type="date"
                name="declaraBrokerFecha"
                value={form?.declaraBrokerFecha || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">F. aviso corredor</label>
              <input
                type="date"
                name="fechaAvisoCorredor"
                value={form?.fechaAvisoCorredor || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">F. aviso aseguradora</label>
              <input
                type="date"
                name="fechaAvisoAseguradora"
                value={form?.fechaAvisoAseguradora || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Doc. completa sin ajustador</label>
              <input
                type="date"
                name="fechaDocCompletaSinAjustador"
                value={form?.fechaDocCompletaSinAjustador || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Doc. completa con ajustador</label>
              <input
                type="date"
                name="fechaDocCompletaConAjustador"
                value={form?.fechaDocCompletaConAjustador || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Consentimiento aseguradora</label>
              <input
                type="date"
                name="fechaConsentimientoAseguradora"
                value={form?.fechaConsentimientoAseguradora || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">F. pago siniestro</label>
              <input
                type="date"
                name="fechaPagoSiniestro"
                value={form?.fechaPagoSiniestro || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">F. reporte</label>
              <input
                type="date"
                name="fechaReporte"
                value={form?.fechaReporte || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Hora reporte</label>
              <input
                type="time"
                name="horaReporte"
                value={form?.horaReporte || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">F. siniestro</label>
              <input
                type="date"
                name="fechaSiniestro"
                value={form?.fechaSiniestro || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Hora siniestro</label>
              <input
                type="time"
                name="horaSiniestro"
                value={form?.horaSiniestro || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Contacto y ubicación</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600">Email de contacto</label>
              <input
                type="email"
                name="emailContacto"
                value={form?.emailContacto || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Teléfono</label>
              <input
                type="text"
                name="telefono"
                value={form?.telefono || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Celular 1</label>
              <input
                type="text"
                name="celular1"
                value={form?.celular1 || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Celular 2</label>
              <input
                type="text"
                name="celular2"
                value={form?.celular2 || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Localidad</label>
              <input
                type="text"
                name="localidad"
                value={form?.localidad || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Lugar del siniestro</label>
              <input
                type="text"
                name="lugarSiniestro"
                value={form?.lugarSiniestro || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Datos del evento</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600">Causal</label>
              <select
                name="causalId"
                value={form?.causalId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              >
                <option value="">Seleccione</option>
                {causalOptions.map((option) => (
                  <option key={option.causalId} value={option.causalId}>
                    {option.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Situación</label>
              <select
                name="situacionEventoId"
                value={form?.situacionEventoId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              >
                <option value="">Seleccione</option>
                {situacionOptions.map((option) => (
                  <option key={option.situacionEventoId} value={option.situacionEventoId}>
                    {option.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Comisaría</label>
              <select
                name="comisariaId"
                value={form?.comisariaId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              >
                <option value="">Seleccione</option>
                {comisariaOptions.map((option) => (
                  <option key={option.comisariaId} value={option.comisariaId}>
                    {option.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Número denuncia</label>
              <input
                type="text"
                name="nroDenuncia"
                value={form?.nroDenuncia || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Tipo denuncia</label>
              <select
                name="tipoDenuncia"
                value={form?.tipoDenuncia || ""}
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
              <label className="text-sm font-medium text-slate-600">F. denuncia</label>
              <input
                type="date"
                name="fechaDenuncia"
                value={form?.fechaDenuncia || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Alcoholemia</label>
              <select
                name="alcoholemiaId"
                value={form?.alcoholemiaId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              >
                <option value="">Seleccione</option>
                {alcoholemiaOptions.map((option) => (
                  <option key={option.alcoholemiaId} value={option.alcoholemiaId}>
                    {option.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Cantidad alcohol</label>
              <input
                type="text"
                name="cantidadAlcohol"
                value={form?.cantidadAlcohol || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Taller</label>
              <input
                type="text"
                name="tallerId"
                value={form?.tallerId || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Ajustador y montos</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600">Ajustador nombre</label>
              <input
                type="text"
                name="ajustadorNombre"
                value={form?.ajustadorNombre || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Ajustador email</label>
              <input
                type="email"
                name="ajustadorEmail"
                value={form?.ajustadorEmail || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Ajustador teléfono</label>
              <input
                type="text"
                name="ajustadorTelefono"
                value={form?.ajustadorTelefono || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Importe siniestro</label>
              <input
                type="number"
                name="importeSiniestro"
                value={form?.importeSiniestro || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Deducible monto</label>
              <input
                type="number"
                name="deducibleMonto"
                value={form?.deducibleMonto || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div className="md:col-span-3">
              <label className="text-sm font-medium text-slate-600">Deducible descripción</label>
              <input
                type="text"
                name="deducibleDescripcion"
                value={form?.deducibleDescripcion || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Beneficiario</label>
              <input
                type="text"
                name="beneficiario"
                value={form?.beneficiario || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Fecha pago indemnización</label>
              <input
                type="date"
                name="fechaPagoIndemnizacion"
                value={form?.fechaPagoIndemnizacion || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Comentario aviso</label>
              <input
                type="text"
                name="comentarioAviso"
                value={form?.comentarioAviso || ""}
                onChange={handleChange}
                className="form-input mt-1 w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600">Comentario denuncia</label>
              <select
                name="comentarioDenuncia"
                value={form?.comentarioDenuncia || ""}
                onChange={handleChange}
                className="form-select mt-1 w-full"
              >
                <option value="">Seleccione una opción</option>
                <option value="dentro_4_horas">Dentro de las primeras 4 horas</option>
                <option value="posterior_4_horas">Posterior a las 4 horas</option>
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Observaciones</h3>
          <textarea
            name="observaciones"
            value={form?.observaciones || ""}
            onChange={handleChange}
            rows={4}
            className="form-input w-full resize-none"
            placeholder="Notas adicionales del siniestro"
          />
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Documentos adjuntos</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Archivo</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Extensión</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Peso (bytes)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(detalle?.documentos || []).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-3 text-sm text-slate-500">Sin documentos.</td>
                  </tr>
                ) : (
                  (detalle?.documentos || []).map((doc) => (
                    <tr key={doc.siniestroDocumentoId}>
                      <td className="px-3 py-2 text-sm text-slate-700">{doc.nombreArchivo}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{doc.extension || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{doc.pesoBytes ?? "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Lista de documentos</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Documento</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Recepción</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Envío</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(detalle?.listaDocumentos || []).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-3 text-sm text-slate-500">Sin documentos listados.</td>
                  </tr>
                ) : (
                  (detalle?.listaDocumentos || []).map((item) => (
                    <tr key={item.siniestroListaDocumentoId}>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.documento || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{toDateOnly(item.fechaRecepcion) || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{toDateOnly(item.fechaEnvio) || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Seguimientos</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Fecha</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Gestión</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Responsable</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Próximo paso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(detalle?.seguimientos || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-3 text-sm text-slate-500">Sin seguimientos registrados.</td>
                  </tr>
                ) : (
                  (detalle?.seguimientos || []).map((item) => (
                    <tr key={item.siniestroSeguimientoId}>
                      <td className="px-3 py-2 text-sm text-slate-700">{toDateTimeValue(item.fecha) || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.gestion || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.responsable || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{toDateOnly(item.proximoPasoFecha) || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Personas involucradas</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Rol</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Nombres</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Documento</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase text-slate-600">Placa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(detalle?.personasInvolucradas || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-3 text-sm text-slate-500">Sin personas involucradas.</td>
                  </tr>
                ) : (
                  (detalle?.personasInvolucradas || []).map((item) => (
                    <tr key={item.siniestroPersonaId}>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.rolPersonaNombre || item.rolPersonaId || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.nombresCompletos || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.documentoIdentidad || "-"}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{item.placa || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </form>
    </div>
  );
}
