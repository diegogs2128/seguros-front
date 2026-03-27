import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeftIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { useNavigate, useParams } from "react-router-dom";
import ApiService from "../../services/api";
import CreateSiniestroWizard from "./CreateWizard";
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
  const firstByRole = (rol) =>
    list.find((item) => Number(item?.rolPersonaId ?? item?.rol ?? item?.Rol) === rol);
  const allByRole = (rol) =>
    list
      .filter((item) => Number(item?.rolPersonaId ?? item?.rol ?? item?.Rol) === rol)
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
  fechaReporte: toDateOnly(detalle.fechaReporte),
  horaReporte: toTimeValue(detalle.horaReporte),
  fechaSiniestro: toDateOnly(detalle.fechaSiniestro),
  horaSiniestro: toTimeValue(detalle.horaSiniestro),
  vehiculoPlaca: detalle.vehiculoPlaca ?? detalle.placa ?? "",
  localidad: detalle.localidad ?? "",
  lugarSiniestro: detalle.lugarSiniestro ?? "",
  ramo: detalle.ramo ?? "",
  ejecutivoCia: detalle.ejecutivoCia ?? "",
  causalId: detalle.causalId ? String(detalle.causalId) : "",
  comisariaId: detalle.comisariaId ? String(detalle.comisariaId) : "",
  tipoDenuncia: detalle.tipoDenuncia ?? "",
  nroDenuncia: detalle.nroDenuncia ?? "",
  alcoholemiaId: detalle.alcoholemiaId ? String(detalle.alcoholemiaId) : "",
  cantidadAlcoholemia: detalle.cantidadAlcoholemia ?? detalle.cantidadAlcohol ?? "",
  fechaDenuncia: toDateOnly(detalle.fechaDenuncia),
  tallerId: detalle.tallerId ? String(detalle.tallerId) : "",
  ajustadorNombre: detalle.ajustadorNombre ?? "",
  ajustadorEmail: detalle.ajustadorEmail ?? "",
  ajustadorTelefono: detalle.ajustadorTelefono ?? "",
  importeSiniestro: detalle.importeSiniestro ?? "",
  deducibleMonto: detalle.deducibleMonto ?? "",
  deducibleDescripcion: detalle.deducibleDescripcion ?? "",
  beneficiario: detalle.beneficiario ?? "",
  fechaPagoIndemnizacion: toDateOnly(detalle.fechaPagoIndemnizacion),
  comentarioAviso: detalle.comentarioAviso ?? "",
  comentarioDenuncia: detalle.comentarioDenuncia ?? "",
  estadoSiniestroId: detalle.estadoSiniestroId ? String(detalle.estadoSiniestroId) : "",
  situacionEventoId: detalle.situacionEventoId
    ? String(detalle.situacionEventoId)
    : detalle.situacionId
    ? String(detalle.situacionId)
    : "",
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

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [detalleResponse] = await Promise.all([
          ApiService.get(`/Siniestro/${id}`),
        ]);

        const detalleData = extractData(detalleResponse);
        if (!mounted) return;
        setDetalle(detalleData);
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

  if (loading) {
    return (
      <div className="flex h-full flex-col gap-4 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
        <div className="flex items-center gap-3 text-[#1e8b9c]">
          <ArrowPathIcon className="h-5 w-5 animate-spin" />
          <p className="text-sm font-semibold">Cargando información del siniestro...</p>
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
    <CreateSiniestroWizard
      mode="edit"
      siniestroId={id}
      poliza={polizaFromDetalle}
      initialData={initialData}
      onCancel={() => navigate(-1)}
      onSaved={() => navigate("/siniestro/lista")}
    />
  );
}
