import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/api";
import {
  toDateTimeValue,
  toDecimalOrNull,
  toNumberOrNull,
} from "./utils";
import {
  DatosEventoEdit,
  FechasContactoEdit,
  InformacionGeneralEdit,
  ObservacionesEdit,
} from "./components/edit/EditCommonSections";
import {
  TransportesEditSection,
  VehicularEditSection,
} from "./components/edit/EditRamoSections";
import {
  BitacoraMovimientosEdit,
  DocumentosAdjuntosEdit,
  ListaDocumentosEdit,
  PersonasInvolucradasEdit,
} from "./components/edit/EditCollectionsSections";

const toDateOnly = (value) => {
  const iso = toDateTimeValue(value);
  return iso ? iso.substring(0, 10) : "";
};

const toTimeValue = (value) => {
  if (!value) return "";
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed.slice(0, 5);
  return trimmed;
};

const toDateOrNull = (value) =>
  value && String(value).trim() !== "" ? toDateOnly(value) : null;

const toTimeOrNull = (value) => {
  if (!value) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  return /^\d{2}:\d{2}$/.test(trimmed) ? `${trimmed}:00` : trimmed;
};

const extractData = (response) => {
  if (response?.data?.data) return response.data.data;
  if (response?.data) return response.data;
  return response;
};

const extractItems = (response) => {
  const data = extractData(response);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const isTransportesRamo = (ramo) =>
  String(ramo || "").toUpperCase().includes("TRANSPORTE");

const buildInitialForm = (detalle) => ({
  siniestroId: detalle.siniestroId,
  polizaId: detalle.polizaId ? String(detalle.polizaId) : "",
  polizaNumero: detalle.numeroPoliza ?? "",
  nroSec: detalle.nroSec ?? "",
  emision: toDateOnly(detalle.emision),
  ejecutivoId: detalle.ejecutivoId ? String(detalle.ejecutivoId) : "",
  nroSiniestroCompania: detalle.nroSiniestroCompania ?? "",
  numeroDeclaracion: detalle.numeroDeclaracion ?? "",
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
  fechaReporte: toDateOnly(detalle.fechaReporte),
  horaReporte: toTimeValue(detalle.horaReporte),
  fechaSiniestro: toDateOnly(detalle.fechaSiniestro),
  horaSiniestro: toTimeValue(detalle.horaSiniestro),
  vehiculoPlaca: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  vehiculoPlacaDetalleSiniestro: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  placa: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  localidad: detalle.localidad ?? "",
  lugarSiniestro: detalle.lugarSiniestro ?? "",
  gravedad: detalle.gravedad ?? detalle.Gravedad ?? "",
  gravedadDetalleSiniestro: detalle.gravedad ?? detalle.Gravedad ?? "",
  ramo: detalle.ramo ?? "",
  ejecutivoCia: detalle.ejecutivoCia ?? "",
  causalId: detalle.causalId ? String(detalle.causalId) : "",
  comisariaId: detalle.comisariaId ? String(detalle.comisariaId) : "",
  situacionEventoId:
    detalle.situacionEventoId || detalle.situacionId
      ? String(detalle.situacionEventoId ?? detalle.situacionId)
      : "",
  tipoDenuncia: detalle.tipoDenuncia ?? "",
  nroDenuncia: detalle.nroDenuncia ?? "",
  alcoholemiaId: detalle.alcoholemiaId ? String(detalle.alcoholemiaId) : "",
  cantidadAlcohol: detalle.cantidadAlcohol ?? detalle.cantidadAlcoholemia ?? "",
  cantidadAlcoholemia: detalle.cantidadAlcoholemia ?? detalle.cantidadAlcohol ?? "",
  fechaDenuncia: toDateOnly(detalle.fechaDenuncia),
  detallePerdida: detalle.detallePerdida ?? detalle.DetallePerdida ?? "",
  tercerosDetalleSiniestro: detalle.tercerosDetalleSiniestro ?? "",
  tallerId: detalle.tallerId ? String(detalle.tallerId) : "",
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
  deducibleDescripcion: detalle.deducibleDescripcion ?? "",
  deducibleMonto: detalle.deducibleMonto ?? "",
  fechaSalidaUnidad: toDateOnly(detalle.fechaSalidaUnidad),
  observacionesReparacion:
    detalle.observacionesReparacion ?? detalle.ObservacionesReparacion ?? "",
  fechaDatosTramite: toDateOnly(detalle.fechaDatosTramite),
  ajustadorNombre: detalle.ajustadorNombre ?? "",
  ajustadorEmail: detalle.ajustadorEmail ?? "",
  ajustadorTelefono: detalle.ajustadorTelefono ?? "",
  importeSiniestro: detalle.importeSiniestro ?? "",
  beneficiario: detalle.beneficiario ?? "",
  fechaPagoIndemnizacion: toDateOnly(detalle.fechaPagoIndemnizacion),
  comentarioAviso: detalle.comentarioAviso ?? "",
  comentarioDenuncia: detalle.comentarioDenuncia ?? "",
  estadoSiniestroId: detalle.estadoSiniestroId ? String(detalle.estadoSiniestroId) : "",
  observaciones: detalle.observaciones ?? "",
});

const emptyPersona = () => ({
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

const mapPersonas = (personas) => {
  const list = Array.isArray(personas) ? personas : [];
  const normalize = (persona) => ({
    ...emptyPersona(),
    nombreCompleto: persona?.nombresCompletos ?? persona?.nombreCompleto ?? "",
    documentoIdentidad: persona?.documentoIdentidad ?? "",
    fechaNacimiento: toDateOnly(persona?.fechaNacimiento),
    licenciaConducir: persona?.licenciaConducir ?? "",
    categoria: persona?.categoriaLicencia ?? persona?.categoria ?? "",
    celular: persona?.celular01 ?? persona?.celular1 ?? "",
    diagnostico: persona?.diagnostico ?? "",
    centroMedico: persona?.centroMedico ?? "",
    placa: persona?.placa ?? "",
    companiaId: persona?.companiaId ? String(persona.companiaId) : "",
  });
  const byRole = (rol) =>
    list.filter((item) => Number(item?.rolPersonaId ?? item?.rol) === rol).map(normalize);
  return {
    conductor: normalize(list.find((item) => Number(item?.rolPersonaId ?? item?.rol) === 1)),
    copiloto: normalize(list.find((item) => Number(item?.rolPersonaId ?? item?.rol) === 2)),
    lesionados: byRole(3).length ? byRole(3) : [emptyPersona()],
    terceros: byRole(4).length ? byRole(4) : [emptyPersona()],
  };
};

const mapDocumentos = (documentos) =>
  (Array.isArray(documentos) ? documentos : []).map((doc) => ({
    id: `existing-${doc.siniestroDocumentoId ?? doc.nombreArchivo}`,
    name: doc.nombreArchivo ?? "Documento",
    size: doc.pesoBytes ?? 0,
    type: doc.extension ?? "",
    url: doc.rutaStorage ?? null,
    siniestroDocumentoId: doc.siniestroDocumentoId,
  }));

const mapListaDocumentos = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    documento: item.documento ?? "",
    fechaRecepcion: toDateOnly(item.fechaRecepcion),
    fechaEnvio: toDateOnly(item.fechaEnvio),
    siniestroListaDocumentoId: item.siniestroListaDocumentoId,
  }));

const mapMovimientos = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    id: item.siniestroSeguimientoId,
    fecha: toDateOnly(item.fecha) || toDateOnly(new Date()),
    timestamp: item.fecha,
    gestion: item.gestion ?? "",
    descripcion: item.acciones ?? item.descripcion ?? "",
    responsable: item.responsable ?? "",
    proximoPaso: toDateOnly(item.proximoPasoFecha),
    proximoPasoFecha: item.proximoPasoFecha,
  }));

const buildPayload = (id, form, personas, documentos, listaDocumentos, movimientos) => {
  const personaTabs = [
    { key: "conductor", label: "Conductor", rolId: 1, multiple: false },
    { key: "copiloto", label: "Copiloto", rolId: 2, multiple: false },
    { key: "lesionados", label: "Lesionados", rolId: 3, multiple: true },
    { key: "terceros", label: "Terceros", rolId: 4, multiple: true },
  ];
  const personasInvolucradas = personaTabs
    .flatMap((tab) => {
      const list = tab.multiple ? personas[tab.key] || [] : [personas[tab.key]];
      return list.map((persona) => {
        const hasData = Object.values(persona || {}).some((value) =>
          typeof value === "string" ? value.trim() !== "" : value != null
        );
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
          Diagnostico: persona.diagnostico || null,
          CentroMedico: persona.centroMedico || null,
          Placa: persona.placa || null,
          CompaniaId: toNumberOrNull(persona.companiaId),
        };
      });
    })
    .filter(Boolean);

  return ({
  SiniestroId: Number(id),
  PolizaId: toNumberOrNull(form.polizaId),
  NroSec: form.nroSec || null,
  Emision: toDateOrNull(form.emision),
  EjecutivoId: toNumberOrNull(form.ejecutivoId),
  NroSiniestroCompania: form.nroSiniestroCompania || null,
  NumeroDeclaracion: form.numeroDeclaracion || null,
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
  ContactoDeclarante: form.contactoDeclarante || null,
  Celular1: form.celular1 || null,
  Celular01: form.celular1 || null,
  Celular2: form.celular2 || null,
  Celular02: form.celular2 || null,
  Telefono: form.telefono || null,
  FechaReporte: toDateOrNull(form.fechaReporte),
  HoraReporte: toTimeOrNull(form.horaReporte),
  FechaSiniestro: toDateOrNull(form.fechaSiniestro),
  HoraSiniestro: toTimeOrNull(form.horaSiniestro),
  Localidad: form.localidad || null,
  LugarSiniestro: form.lugarSiniestro || null,
  VehiculoPlaca:
    form.vehiculoPlaca || form.vehiculoPlacaDetalleSiniestro || form.placa || null,
  Ramo: form.ramo || null,
  EjecutivoCia: form.ejecutivoCia || null,
  CausalId: toNumberOrNull(form.causalId),
  AlcoholemiaId: toNumberOrNull(form.alcoholemiaId),
  Cantidadalcoholemia: toDecimalOrNull(
    form.cantidadAlcoholemia || form.cantidadAlcohol
  ),
  CantidadAlcoholemia: toDecimalOrNull(
    form.cantidadAlcoholemia || form.cantidadAlcohol
  ),
  FechaDenuncia: toDateOrNull(form.fechaDenuncia),
  ComisariaId: toNumberOrNull(form.comisariaId),
  NroDenuncia: form.nroDenuncia || null,
  TipoDenuncia: form.tipoDenuncia || null,
  TallerId: toNumberOrNull(form.tallerId),
  AsesorReparacion: form.asesorReparacion || null,
  ContactoReparacion: form.contactoReparacion || null,
  EmailAsesorReparacion: form.emailAsesorReparacion || null,
  MontoAprobado: toDecimalOrNull(form.montoAprobado),
  MonedaMontoAprobado: form.monedaMontoAprobado || null,
  MonedaDeducibleAplicado: form.monedaDeducibleAplicado || null,
  FechaSalidaUnidad: toDateOrNull(form.fechaSalidaUnidad),
  ObservacionesReparacion: form.observacionesReparacion || null,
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
  SituacionId: toNumberOrNull(form.situacionEventoId),
  Gravedad: form.gravedad || form.gravedadDetalleSiniestro || null,
  DetallePerdida: form.detallePerdida || null,
  TercerosDetalleSiniestro: form.tercerosDetalleSiniestro || null,
  Observaciones: form.observaciones || null,
  Documentos: documentos.map((doc) => ({
    Nombre: doc.name,
    Tamano: doc.size,
    Tipo: doc.type || null,
    SiniestroDocumentoId: doc.siniestroDocumentoId,
  })),
  ListaDocumentos: listaDocumentos,
  Seguimientos: movimientos.map((mov) => ({
    Fecha: mov.timestamp || mov.fecha,
    FechaMostrar: mov.fecha,
    Gestion: mov.gestion,
    Descripcion: mov.descripcion || null,
    Responsable: mov.responsable || null,
    ProximoPaso: toDateOrNull(mov.proximoPaso),
  })),
  PersonasInvolucradas: personasInvolucradas,
  });
};

export default function EditSiniestro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(null);
  const [personas, setPersonas] = useState({
    conductor: emptyPersona(),
    copiloto: emptyPersona(),
    lesionados: [emptyPersona()],
    terceros: [emptyPersona()],
  });
  const [documentos, setDocumentos] = useState([]);
  const [listaDocumentos, setListaDocumentos] = useState([]);
  const [listaDraft, setListaDraft] = useState({
    documento: "",
    fechaRecepcion: "",
    fechaEnvio: "",
    editIndex: -1,
  });
  const [movimientos, setMovimientos] = useState([]);
  const [movimientoDraft, setMovimientoDraft] = useState({
    gestion: "",
    descripcion: "",
    proximoPaso: "",
  });
  const [catalogos, setCatalogos] = useState({
    estados: [],
    causales: [],
    comisarias: [],
    situaciones: [],
    alcoholemias: [],
    talleres: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
          talleresResponse,
        ] = await Promise.all([
          ApiService.get(`/Siniestro/${id}`),
          ApiService.get("/SiniestroEstado/Obtener"),
          ApiService.get("/SiniestroCausal"),
          ApiService.get("/SiniestroComisaria"),
          ApiService.get("/SiniestroSituacion"),
          ApiService.get("/SiniestroAlcoholemia"),
          ApiService.get("/SiniestroTaller"),
        ]);

        if (!mounted) return;
        const detalleData = extractData(detalleResponse);
        setDetalle(detalleData);
        setForm(buildInitialForm(detalleData));
        setPersonas(mapPersonas(detalleData.personasInvolucradas));
        setDocumentos(mapDocumentos(detalleData.documentos));
        setListaDocumentos(mapListaDocumentos(detalleData.listaDocumentos));
        setMovimientos(mapMovimientos(detalleData.seguimientos));
        setCatalogos({
          estados: extractItems(estadosResponse),
          causales: extractItems(causalesResponse),
          comisarias: extractItems(comisariasResponse),
          situaciones: extractItems(situacionesResponse),
          alcoholemias: extractItems(alcoholemiasResponse),
          talleres: extractItems(talleresResponse),
        });
      } catch (err) {
        if (!mounted) return;
        console.error("Error cargando detalle de siniestro", err);
        setError(
          err?.response?.data?.message ||
            "No se pudo cargar la informacion del siniestro."
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [id]);

  const isTransportes = useMemo(
    () => isTransportesRamo(form?.ramo ?? detalle?.ramo),
    [detalle, form]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "vehiculoPlaca" ? { vehiculoPlacaDetalleSiniestro: value, placa: value } : {}),
      ...(name === "vehiculoPlacaDetalleSiniestro" ? { vehiculoPlaca: value, placa: value } : {}),
      ...(name === "gravedad" ? { gravedadDetalleSiniestro: value } : {}),
      ...(name === "gravedadDetalleSiniestro" ? { gravedad: value } : {}),
      ...(name === "cantidadAlcohol" ? { cantidadAlcoholemia: value } : {}),
      ...(name === "cantidadAlcoholemia" ? { cantidadAlcohol: value } : {}),
    }));
  };

  const handlePersonaChange = (rol, index, field, value) => {
    setPersonas((prev) => {
      if (Array.isArray(prev[rol])) {
        const nextList = [...prev[rol]];
        nextList[index] = { ...emptyPersona(), ...nextList[index], [field]: value };
        return { ...prev, [rol]: nextList };
      }
      return { ...prev, [rol]: { ...emptyPersona(), ...prev[rol], [field]: value } };
    });
  };

  const handlePersonaAdd = (rol) => {
    setPersonas((prev) =>
      Array.isArray(prev[rol])
        ? { ...prev, [rol]: [...prev[rol], emptyPersona()] }
        : prev
    );
  };

  const handlePersonaRemove = (rol, index) => {
    setPersonas((prev) => {
      if (!Array.isArray(prev[rol]) || prev[rol].length <= 1) return prev;
      return { ...prev, [rol]: prev[rol].filter((_, idx) => idx !== index) };
    });
  };

  const handleDocumentoAdd = (event) => {
    const files = Array.from(event.target.files || []);
    setDocumentos((prev) => [
      ...prev,
      ...files.map((file) => ({
        id: `${file.name}-${file.lastModified}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
      })),
    ]);
    event.target.value = "";
  };

  const handleListaAdd = () => {
    if (!listaDraft.documento?.trim()) return;
    const item = {
      documento: listaDraft.documento,
      fechaRecepcion: listaDraft.fechaRecepcion || null,
      fechaEnvio: listaDraft.fechaEnvio || null,
    };
    setListaDocumentos((prev) => {
      if (listaDraft.editIndex >= 0) {
        const next = [...prev];
        next[listaDraft.editIndex] = { ...next[listaDraft.editIndex], ...item };
        return next;
      }
      return [...prev, item];
    });
    setListaDraft({ documento: "", fechaRecepcion: "", fechaEnvio: "", editIndex: -1 });
  };

  const handleMovimientoAdd = () => {
    if (!movimientoDraft.gestion?.trim()) return;
    const today = new Date().toISOString().split("T")[0];
    setMovimientos((prev) => [
      ...prev,
      {
        fecha: today,
        timestamp: today,
        gestion: movimientoDraft.gestion,
        descripcion: movimientoDraft.descripcion,
        proximoPaso: movimientoDraft.proximoPaso,
      },
    ]);
    setMovimientoDraft({ gestion: "", descripcion: "", proximoPaso: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      await ApiService.put(
        `/Siniestro/Actualizar/${id}`,
        buildPayload(id, form, personas, documentos, listaDocumentos, movimientos)
      );
      navigate("/siniestro/lista");
    } catch (err) {
      console.error("Error actualizando siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo actualizar el siniestro. Intente nuevamente"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full flex-col gap-4 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
        <div className="flex items-center gap-3 text-[#1e8b9c]">
          <ArrowPathIcon className="h-5 w-5 animate-spin" />
          <p className="text-sm font-semibold">Cargando informacion del siniestro...</p>
        </div>
      </div>
    );
  }

  if (error || !detalle || !form) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl bg-white p-6 text-center shadow-lg dark:bg-gray-900">
        <p className="text-sm text-rose-600">
          {error || "No se encontro el siniestro."}
        </p>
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
            Edicion de siniestro
          </p>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
            Detalle #{detalle?.siniestroId}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isTransportes ? "Ramo Transportes" : "Ramo vehicular/general"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon className="h-5 w-5" /> Volver
          </button>
          <button
            type="submit"
            form="edit-siniestro-form"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-[#187483] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving && <ArrowPathIcon className="h-4 w-4 animate-spin" />}
            Guardar cambios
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
        <InformacionGeneralEdit
          form={form}
          onChange={handleChange}
          estados={catalogos.estados}
        />
        <FechasContactoEdit form={form} onChange={handleChange} />
        <DatosEventoEdit
          form={form}
          onChange={handleChange}
          causales={catalogos.causales}
          comisarias={catalogos.comisarias}
          situaciones={catalogos.situaciones}
          alcoholemias={catalogos.alcoholemias}
        />
        {isTransportes ? (
          <TransportesEditSection
            form={form}
            onChange={handleChange}
            estados={catalogos.estados}
          />
        ) : (
          <VehicularEditSection
            form={form}
            onChange={handleChange}
            talleres={catalogos.talleres}
            estados={catalogos.estados}
          />
        )}
        <PersonasInvolucradasEdit
          personas={personas}
          onChange={handlePersonaChange}
          onAdd={handlePersonaAdd}
          onRemove={handlePersonaRemove}
        />
        <ListaDocumentosEdit
          items={listaDocumentos}
          draft={listaDraft}
          onDraftChange={setListaDraft}
          onAdd={handleListaAdd}
          onEdit={(index) =>
            setListaDraft({
              ...listaDocumentos[index],
              editIndex: index,
            })
          }
          onRemove={(index) =>
            setListaDocumentos((prev) => prev.filter((_, idx) => idx !== index))
          }
        />
        <DocumentosAdjuntosEdit
          documentos={documentos}
          onAdd={handleDocumentoAdd}
          onRemove={(index) =>
            setDocumentos((prev) => prev.filter((_, idx) => idx !== index))
          }
        />
        <BitacoraMovimientosEdit
          movimientos={movimientos}
          draft={movimientoDraft}
          onDraftChange={setMovimientoDraft}
          onAdd={handleMovimientoAdd}
          onRemove={(index) =>
            setMovimientos((prev) => prev.filter((_, idx) => idx !== index))
          }
        />
        <ObservacionesEdit form={form} onChange={handleChange} />
      </form>
    </div>
  );
}
