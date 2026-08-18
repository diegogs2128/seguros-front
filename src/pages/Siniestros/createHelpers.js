const todayIsoDate = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
};

export const buildInitialForm = () => ({
  // Información General
  polizaId: "",
  polizaNumero: "",
  ejecutivoCia: "",
  fechaSiniestro: todayIsoDate(),
  horaSiniestro: "",
  fechaReporte: "",
  horaReporte: "",
  emailContacto: "",
  contactoDeclarante: "",
  

  // Responsables y Contacto
  personaDeclarante: "",
  ContactoAseguradoRyC: "",
  emailRyC: "",
  ejecutivoId: "",

  // DETALLES DEL SINIESTRO
  localidad: "",
  lugarSiniestro: "",
  causalId: "",
  vehiculoPlacaDetalleSiniestro: "",
  detallePerdida: "",
  observaciones: "",
  tercerosDetalleSiniestro: "",
  gravedadDetalleSiniestro: "",
  tipoDenuncia: "",
  comisariaId: "",
  nroDenuncia: "",
  fechaDenuncia: "",
  alcoholemiaId: "",
  cantidadAlcoholemia: "",
  comentarioDenuncia: "",

  // PERSONAS INVOLUCRADAS

  // DETALLES DE LA REPARACIÓN
  tallerId: "",
  asesorReparacion: "",
  contactoReparacion: "",
  emailAsesorReparacion: "",
  monedaMontoAprobado: "S/.",
  montoAprobado: "",
  monedaDeducibleAplicado: "S/.",
  deducibleDescripcion: "",
  deducibleMonto: "",
  fechaSalidaUnidad: "",
  observacionesReparacion: "",

  // DATOS DEL TRÁMITE
  estadoSiniestroId: "",
  fechaDatosTramite: todayIsoDate(),
  importeSiniestro: "",


  

  vehiculoPlaca: "",

  contratanteNombre: "",
  ramo: "",
  nroSec: "",
  emision: "",
  
  nroSiniestroCompania: "",
  numeroDeclaracion: "",
    
  declaraBrokerFecha: "",
  fechaAvisoCorredor: "",
  fechaAvisoAseguradora: "",
  fechaDocCompletaSinAjustador: "",
  fechaDocCompletaConAjustador: "",
  fechaConsentimientoAseguradora: "",
  fechaPagoSiniestro: "",
  
  celular1: "",
  celular2: "",
  telefono: "",
    
  gravedad: "",
    
  ajustadorNombre: "",
  ajustadorEmail: "",
  ajustadorTelefono: "",
  
  
  
  
  
  
  
  situacionEventoId: "",
  
  beneficiario: "",
  fechaPagoIndemnizacion: "",
  comentarioAviso: "",  
});

export const getPolizaDisplayValue = (poliza, keyCandidates) => {
  for (const key of keyCandidates) {
    if (poliza?.[key] != null) {
      return poliza[key];
    }
  }
  return "";
};

export const getSiniestroSectionOrder = (isTransportes) => {
  const commonSections = [
    "detalles-siniestro",
    "personas-involucradas",
    "lista-documentos",
    "observaciones",
    "documentos-siniestro",
    "bitacora-movimientos",
    "estado-siniestro",
  ];

  if (isTransportes) {
    return [
      "detalles-siniestro",
      "personas-involucradas",
      "ajustador",
      ...commonSections.slice(2),
    ];
  }

  return [
    "detalles-siniestro",
    "personas-involucradas",
    "detalles-reparacion",
    ...commonSections.slice(2),
  ];
};

/**
 * Indica si una persona del formulario tiene algún dato cargado.
 * Debe coincidir con el criterio de buildSiniestroPayload, porque de eso depende
 * que el índice del payload se corresponda con el rastro.
 */
const personaTieneDatos = (persona) =>
  Object.values(persona || {}).some((value) => {
    if (typeof value === "string") return value.trim() !== "";
    return value != null && value !== "";
  });

/**
 * Devuelve, en el mismo orden en que buildSiniestroPayload arma
 * PersonasInvolucradas, a qué pestaña e índice del formulario corresponde cada
 * persona enviada. Sirve para traducir un error del backend del estilo
 * personasInvolucradas[2].documentoIdentidad al campo visible en pantalla.
 */
export const buildPersonaTrail = ({ personas, personaTabs }) =>
  personaTabs.flatMap((tab) => {
    const lista = tab.multiple ? personas[tab.key] || [] : [personas[tab.key]];
    return lista
      .map((persona, indice) => (personaTieneDatos(persona) ? { tabKey: tab.key, indice } : null))
      .filter(Boolean);
  });

export const buildSiniestroPayload = ({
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
}) => {
  const participantesPayload = personaTabs
    .flatMap((tab) => {
      const personasList = tab.multiple
        ? personas[tab.key] || []
        : [personas[tab.key]];

      return personasList.map((persona) => {
        const hasData = Object.values(persona || {}).some((value) => {
          if (typeof value === "string") return value.trim() !== "";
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
    // El backend guarda Responsable y Acciones en columnas distintas; antes
    // recibía la descripción en las dos y el comercial elegido se perdía.
    Responsable: mov.comercialSiniestroNombre || null,
    Descripcion: mov.descripcion || null,
    ProximoPaso: toDateOnly(mov.proximoPaso),
    ComercialSiniestroId: toNumberOrNull(mov.comercialSiniestroId),
  }));

  const situacionSeleccionada = toNumberOrNull(form.situacionEventoId);

  return {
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
    FechaDocCompletaSinAjustador: toDateOnly(form.fechaDocCompletaSinAjustador),
    FechaDocCompletaConAjustador: toDateOnly(form.fechaDocCompletaConAjustador),
    FechaConsentimientoAseguradora: toDateOnly(form.fechaConsentimientoAseguradora),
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
    Gravedad: form.gravedad || form.gravedadDetalleSiniestro || null,
    VehiculoPlaca: form.vehiculoPlaca || form.vehiculoPlacaDetalleSiniestro || "",
    DetallePerdida: form.detallePerdida || null,
    TercerosDetalleSiniestro: form.tercerosDetalleSiniestro || null,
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
};
