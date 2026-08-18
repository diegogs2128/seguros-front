/**
 * Validación del registro de siniestro en el navegador.
 *
 * Espeja las reglas de
 * CorredoraSeguros.Application/Siniestros/Validation/SiniestroRegistroValidator.cs.
 * Los largos máximos son el ancho real de cada columna: la base corre con
 * STRICT_TRANS_TABLES, así que un texto más largo aborta el INSERT en vez de
 * truncarse. Validando acá el usuario ve el campo y el límite antes de enviar.
 *
 * Si cambia un límite hay que tocar los dos archivos.
 *
 * Las claves de error usan el nombre del input (atributo `name`) para los campos
 * planos, y claves compuestas para las colecciones:
 *   persona.<tab>.<indice>.<campo>
 *   movimiento.<indice>.<campo>
 *   documento.<indice>
 *   listaDocumento.<indice>.<campo>
 */

// ---------------------------------------------------------------------------
// Límites (ancho de columna en BD)
// ---------------------------------------------------------------------------
export const LIMITES = {
  nroSiniestroCompania: 60,
  numeroDeclaracion: 60,
  contratanteNombre: 250,
  personaDeclarante: 200,
  contactoDeclarante: 30,
  ContactoAseguradoRyC: 30,
  emailContacto: 200,
  emailRyC: 200,
  celular1: 30,
  celular2: 30,
  telefono: 30,
  localidad: 200,
  lugarSiniestro: 300,
  ejecutivoCia: 200,
  nroDenuncia: 80,
  tipoDenuncia: 50,
  vehiculoPlacaDetalleSiniestro: 20,
  gravedadDetalleSiniestro: 50,
  comentarioAviso: 50,
  comentarioDenuncia: 50,
  deducibleDescripcion: 500,
  beneficiario: 250,
  ajustadorNombre: 200,
  ajustadorEmail: 200,
  ajustadorTelefono: 50,
  asesorReparacion: 200,
  contactoReparacion: 30,
  emailAsesorReparacion: 200,
  monedaMontoAprobado: 10,
  monedaDeducibleAplicado: 10,
  observaciones: 65535,
  observacionesReparacion: 65535,
  detallePerdida: 65535,
  tercerosDetalleSiniestro: 65535,
  // personas
  nombreCompleto: 250,
  documentoIdentidad: 30,
  licenciaConducir: 30,
  categoria: 20,
  diagnostico: 500,
  centroMedico: 250,
  placa: 20,
  celular: 30,
  // movimientos
  gestion: 500,
  descripcion: 500,
  // lista de documentos
  documento: 250,
};

const MAX_MONTO = 9999999999.99; // decimal(12,2)
const MAX_CANTIDAD_ALCOHOL = 99999999.99; // decimal(10,2)
const FECHA_MINIMA = "1990-01-01";

export const EXTENSIONES_PERMITIDAS = [
  ".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx", ".xls", ".xlsx",
];
export const MAX_TAMANO_ARCHIVO = 10 * 1024 * 1024;

const RE_EMAIL = /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/;
const RE_TELEFONO = /^[0-9+()\-\s]{6,}$/;
const RE_DOCUMENTO = /^[A-Za-z0-9-]{6,}$/;
const RE_PLACA = /^[A-Za-z0-9-]{5,}$/;

// ---------------------------------------------------------------------------
// Metadatos de campo: etiqueta legible y paso del wizard donde vive.
// Los usa el panel de errores para decir "Paso 1 · Localidad" y saltar al input.
// ---------------------------------------------------------------------------
export const CAMPOS_META = {
  polizaId: { label: "Póliza", paso: 1 },
  nroSiniestroCompania: { label: "Número de siniestro compañía", paso: 1 },
  ejecutivoCia: { label: "Ejecutivo asignado", paso: 1 },
  fechaSiniestro: { label: "Fecha del siniestro", paso: 1 },
  horaSiniestro: { label: "Hora del siniestro", paso: 1 },
  fechaReporte: { label: "Fecha de reporte", paso: 1 },
  horaReporte: { label: "Hora de reporte", paso: 1 },
  emailContacto: { label: "Correo", paso: 1 },
  contactoDeclarante: { label: "Contacto declarante", paso: 1 },
  personaDeclarante: { label: "Asegurado", paso: 1 },
  ContactoAseguradoRyC: { label: "Contacto asegurado", paso: 1 },
  emailRyC: { label: "Email del asegurado", paso: 1 },
  ejecutivoId: { label: "Ejecutivo comercial", paso: 1 },

  localidad: { label: "Localidad", paso: 2 },
  lugarSiniestro: { label: "Lugar del evento", paso: 2 },
  causalId: { label: "Causal", paso: 2 },
  vehiculoPlacaDetalleSiniestro: { label: "Placa", paso: 2 },
  detallePerdida: { label: "Detalle de la pérdida", paso: 2 },
  tercerosDetalleSiniestro: { label: "Terceros", paso: 2 },
  gravedadDetalleSiniestro: { label: "Gravedad", paso: 2 },
  tipoDenuncia: { label: "Denuncia", paso: 2 },
  comisariaId: { label: "Comisaría", paso: 2 },
  nroDenuncia: { label: "Número de denuncia", paso: 2 },
  fechaDenuncia: { label: "Fecha de denuncia", paso: 2 },
  alcoholemiaId: { label: "Alcoholemia", paso: 2 },
  cantidadAlcoholemia: { label: "Cantidad de alcohol", paso: 2 },
  comentarioDenuncia: { label: "Comentario de la denuncia", paso: 2 },

  tallerId: { label: "Taller", paso: 2 },
  asesorReparacion: { label: "Asesor de reparación", paso: 2 },
  contactoReparacion: { label: "Contacto de reparación", paso: 2 },
  emailAsesorReparacion: { label: "Email del asesor", paso: 2 },
  montoAprobado: { label: "Monto aprobado", paso: 2 },
  monedaMontoAprobado: { label: "Moneda del monto aprobado", paso: 2 },
  monedaDeducibleAplicado: { label: "Moneda del deducible", paso: 2 },
  deducibleDescripcion: { label: "Deducible aplicado", paso: 2 },
  deducibleMonto: { label: "Monto de deducible", paso: 2 },
  fechaSalidaUnidad: { label: "Fecha de salida de la unidad", paso: 2 },
  observacionesReparacion: { label: "Observaciones de reparación", paso: 2 },

  observaciones: { label: "Observaciones", paso: 2 },
  estadoSiniestroId: { label: "Estado del siniestro", paso: 2 },
  fechaDatosTramite: { label: "Fecha del trámite", paso: 2 },
  importeSiniestro: { label: "Importe del siniestro", paso: 2 },
  beneficiario: { label: "Beneficiario", paso: 2 },
  fechaPagoIndemnizacion: { label: "Fecha de pago de indemnización", paso: 2 },

  fechaAvisoCorredor: { label: "Fecha aviso al corredor", paso: 2 },
  fechaAvisoAseguradora: { label: "Fecha aviso a la aseguradora", paso: 2 },
  comentarioAviso: { label: "Comentario del aviso", paso: 2 },
  ajustadorNombre: { label: "Nombre del ajustador", paso: 2 },
  ajustadorEmail: { label: "Email del ajustador", paso: 2 },
  ajustadorTelefono: { label: "Teléfono del ajustador", paso: 2 },
  fechaDocCompletaSinAjustador: { label: "Fecha doc. completa sin ajustador", paso: 2 },
  fechaDocCompletaConAjustador: { label: "Fecha doc. completa con ajustador", paso: 2 },
};

const ETIQUETAS_PERSONA = {
  nombreCompleto: "Nombres completos",
  documentoIdentidad: "Doc. identidad",
  fechaNacimiento: "F. nacimiento",
  licenciaConducir: "Lic. de conducir",
  categoria: "Categoría",
  celular: "Celular",
  diagnostico: "Diagnóstico",
  centroMedico: "Centro médico",
  placa: "Placa",
  companiaId: "Compañía",
};

const ETIQUETAS_MOVIMIENTO = {
  gestion: "Gestión",
  descripcion: "Acciones",
  proximoPaso: "Próximo paso",
  comercialSiniestroId: "Responsable",
};

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
const esVacio = (v) => v === null || v === undefined || String(v).trim() === "";
const hoyIso = () => new Date().toISOString().slice(0, 10);

const soloFecha = (valor) => {
  if (esVacio(valor)) return null;
  const texto = String(valor);
  return texto.length >= 10 ? texto.slice(0, 10) : texto;
};

class Errores {
  constructor() {
    this.mapa = {};
  }
  add(campo, mensaje) {
    if (!campo || this.mapa[campo]) return;
    this.mapa[campo] = mensaje;
  }
  largo(campo, valor, etiqueta, max = LIMITES[campo]) {
    if (!max || esVacio(valor)) return;
    const texto = String(valor);
    if (texto.length > max) {
      this.add(campo, `${etiqueta} admite hasta ${max} caracteres (tiene ${texto.length}).`);
    }
  }
  email(campo, valor, etiqueta) {
    if (esVacio(valor)) return;
    if (!RE_EMAIL.test(String(valor).trim())) {
      this.add(campo, `${etiqueta} no tiene un formato válido (ejemplo: nombre@dominio.com).`);
    }
  }
  telefono(campo, valor, etiqueta) {
    if (esVacio(valor)) return;
    if (!RE_TELEFONO.test(String(valor).trim())) {
      this.add(campo, `${etiqueta} solo admite números, espacios y los signos + ( ) - (mínimo 6 caracteres).`);
    }
  }
  monto(campo, valor, etiqueta, max = MAX_MONTO) {
    if (esVacio(valor)) return;
    const numero = Number(valor);
    if (Number.isNaN(numero)) {
      this.add(campo, `${etiqueta} debe ser un número.`);
    } else if (numero < 0) {
      this.add(campo, `${etiqueta} no puede ser negativo.`);
    } else if (numero > max) {
      this.add(campo, `${etiqueta} excede el máximo permitido.`);
    }
  }
  noFutura(campo, valor, etiqueta) {
    const fecha = soloFecha(valor);
    if (!fecha) return;
    if (fecha > hoyIso()) this.add(campo, `${etiqueta} no puede ser futura.`);
  }
  noAnterior(campo, valor, referencia, etiqueta, etiquetaRef) {
    const fecha = soloFecha(valor);
    const ref = soloFecha(referencia);
    if (!fecha || !ref) return;
    if (fecha < ref) this.add(campo, `${etiqueta} no puede ser anterior a ${etiquetaRef}.`);
  }
}

// ---------------------------------------------------------------------------
// Validación principal
// ---------------------------------------------------------------------------

/**
 * @returns {{ errores: Record<string,string>, primerPaso: number|null }}
 */
export function validarSiniestro({
  form,
  personas,
  personaTabs,
  documentos = [],
  documentosLista = [],
  movimientos = [],
  isTransportes = false,
  requiresAlcoholQuantity = false,
}) {
  const e = new Errores();
  const hoy = hoyIso();

  // ------------------------------------------------------------ obligatorios
  if (esVacio(form.polizaId)) {
    e.add("polizaId", "No se identificó la póliza. Vuelva a buscarla desde el paso anterior.");
  }

  if (esVacio(form.nroSiniestroCompania)) {
    e.add("nroSiniestroCompania", "Ingrese el número de siniestro de la compañía.");
  } else {
    e.largo("nroSiniestroCompania", form.nroSiniestroCompania, "El número de siniestro de la compañía");
  }

  if (esVacio(form.fechaSiniestro)) {
    e.add("fechaSiniestro", "Indique la fecha del siniestro.");
  } else if (soloFecha(form.fechaSiniestro) > hoy) {
    e.add("fechaSiniestro", "La fecha del siniestro no puede ser futura.");
  } else if (soloFecha(form.fechaSiniestro) < FECHA_MINIMA) {
    e.add("fechaSiniestro", "La fecha del siniestro es demasiado antigua. Verifique el dato.");
  }

  if (esVacio(form.horaSiniestro)) {
    e.add("horaSiniestro", "Indique la hora del siniestro.");
  }

  if (esVacio(form.localidad)) {
    e.add("localidad", "Indique la localidad del siniestro.");
  } else {
    e.largo("localidad", form.localidad, "La localidad");
  }

  if (esVacio(form.lugarSiniestro)) {
    e.add("lugarSiniestro", "Indique el lugar del evento.");
  } else {
    e.largo("lugarSiniestro", form.lugarSiniestro, "El lugar del evento");
  }

  // ------------------------------------------------------------ fechas
  e.noFutura("fechaReporte", form.fechaReporte, "La fecha de reporte");
  e.noFutura("fechaDenuncia", form.fechaDenuncia, "La fecha de denuncia");
  e.noFutura("fechaAvisoCorredor", form.fechaAvisoCorredor, "La fecha de aviso al corredor");
  e.noFutura("fechaAvisoAseguradora", form.fechaAvisoAseguradora, "La fecha de aviso a la aseguradora");

  const refSiniestro = "la fecha del siniestro";
  e.noAnterior("fechaReporte", form.fechaReporte, form.fechaSiniestro, "La fecha de reporte", refSiniestro);
  e.noAnterior("fechaDenuncia", form.fechaDenuncia, form.fechaSiniestro, "La fecha de denuncia", refSiniestro);
  e.noAnterior("fechaAvisoCorredor", form.fechaAvisoCorredor, form.fechaSiniestro, "La fecha de aviso al corredor", refSiniestro);
  e.noAnterior("fechaAvisoAseguradora", form.fechaAvisoAseguradora, form.fechaSiniestro, "La fecha de aviso a la aseguradora", refSiniestro);
  e.noAnterior("fechaSalidaUnidad", form.fechaSalidaUnidad, form.fechaSiniestro, "La fecha de salida de la unidad", refSiniestro);
  e.noAnterior("fechaPagoIndemnizacion", form.fechaPagoIndemnizacion, form.fechaSiniestro, "La fecha de pago de indemnización", refSiniestro);
  e.noAnterior(
    "fechaAvisoAseguradora",
    form.fechaAvisoAseguradora,
    form.fechaAvisoCorredor,
    "El aviso a la aseguradora",
    "el aviso al corredor"
  );

  if (!esVacio(form.fechaReporte) && esVacio(form.horaReporte)) {
    e.add("horaReporte", "Indique la hora de reporte o deje la fecha en blanco.");
  }

  // ------------------------------------------------------------ contacto
  e.email("emailContacto", form.emailContacto, "El correo de contacto");
  e.email("emailRyC", form.emailRyC, "El email del asegurado");
  e.email("ajustadorEmail", form.ajustadorEmail, "El email del ajustador");
  e.email("emailAsesorReparacion", form.emailAsesorReparacion, "El email del asesor de reparación");

  e.telefono("contactoDeclarante", form.contactoDeclarante, "El contacto del declarante");
  e.telefono("ContactoAseguradoRyC", form.ContactoAseguradoRyC, "El contacto del asegurado");
  e.telefono("ajustadorTelefono", form.ajustadorTelefono, "El teléfono del ajustador");
  e.telefono("contactoReparacion", form.contactoReparacion, "El contacto de reparación");

  e.largo("contactoDeclarante", form.contactoDeclarante, "El contacto del declarante");
  e.largo("ContactoAseguradoRyC", form.ContactoAseguradoRyC, "El contacto del asegurado");
  e.largo("emailContacto", form.emailContacto, "El correo de contacto");
  e.largo("emailRyC", form.emailRyC, "El email del asegurado");
  e.largo("personaDeclarante", form.personaDeclarante, "El asegurado");
  e.largo("ejecutivoCia", form.ejecutivoCia, "El ejecutivo asignado");

  // ------------------------------------------------------------ detalles
  e.largo("gravedadDetalleSiniestro", form.gravedadDetalleSiniestro, "La gravedad");
  e.largo("tipoDenuncia", form.tipoDenuncia, "La denuncia");
  e.largo("nroDenuncia", form.nroDenuncia, "El número de denuncia");
  e.largo("comentarioDenuncia", form.comentarioDenuncia, "El comentario de la denuncia");
  e.largo("comentarioAviso", form.comentarioAviso, "El comentario del aviso");
  e.largo("detallePerdida", form.detallePerdida, "El detalle de la pérdida");
  e.largo("tercerosDetalleSiniestro", form.tercerosDetalleSiniestro, "Terceros");
  e.largo("observaciones", form.observaciones, "Las observaciones");

  const placa = form.vehiculoPlacaDetalleSiniestro || form.vehiculoPlaca;
  if (!esVacio(placa)) {
    e.largo("vehiculoPlacaDetalleSiniestro", placa, "La placa");
    if (!RE_PLACA.test(String(placa).trim())) {
      e.add("vehiculoPlacaDetalleSiniestro", "La placa solo admite letras, números y guiones (mínimo 5 caracteres).");
    }
  }

  if (requiresAlcoholQuantity && esVacio(form.cantidadAlcoholemia)) {
    e.add("cantidadAlcoholemia", "El resultado de alcoholemia es positivo: indique la cantidad.");
  }
  if (!esVacio(form.cantidadAlcoholemia)) {
    e.monto("cantidadAlcoholemia", form.cantidadAlcoholemia, "La cantidad de alcohol", MAX_CANTIDAD_ALCOHOL);
    if (esVacio(form.alcoholemiaId)) {
      e.add("alcoholemiaId", "Seleccione el resultado de alcoholemia que corresponde a la cantidad indicada.");
    }
  }

  if (!esVacio(form.nroDenuncia) && esVacio(form.tipoDenuncia)) {
    e.add("tipoDenuncia", "Indique el tipo de denuncia que corresponde al número ingresado.");
  }

  // ------------------------------------------------------------ montos
  e.monto("importeSiniestro", form.importeSiniestro, "El importe del siniestro");
  e.monto("deducibleMonto", form.deducibleMonto, "El monto de deducible");
  e.monto("montoAprobado", form.montoAprobado, "El monto aprobado");
  e.largo("deducibleDescripcion", form.deducibleDescripcion, "El deducible aplicado");
  e.largo("beneficiario", form.beneficiario, "El beneficiario");

  // ------------------------------------------------------------ reparación / ajustador
  if (isTransportes) {
    e.largo("ajustadorNombre", form.ajustadorNombre, "El nombre del ajustador");
    e.largo("ajustadorEmail", form.ajustadorEmail, "El email del ajustador");
    e.largo("ajustadorTelefono", form.ajustadorTelefono, "El teléfono del ajustador");
  } else {
    e.largo("asesorReparacion", form.asesorReparacion, "El asesor de reparación");
    e.largo("contactoReparacion", form.contactoReparacion, "El contacto de reparación");
    e.largo("emailAsesorReparacion", form.emailAsesorReparacion, "El email del asesor");
    e.largo("observacionesReparacion", form.observacionesReparacion, "Las observaciones de reparación");
  }

  validarPersonas(e, personas, personaTabs, hoy);
  validarMovimientos(e, movimientos);
  validarDocumentos(e, documentos);
  validarListaDocumentos(e, documentosLista);

  const errores = e.mapa;
  return { errores, primerPaso: primerPasoConError(errores) };
}

function personaTieneDatos(persona) {
  if (!persona) return false;
  return Object.values(persona).some((valor) => !esVacio(valor));
}

function validarPersonas(e, personas, personaTabs, hoy) {
  if (!personas || !personaTabs) return;

  const documentosVistos = new Map();

  personaTabs.forEach((tab) => {
    const lista = tab.multiple ? personas[tab.key] || [] : [personas[tab.key]];

    lista.forEach((persona, indice) => {
      if (!personaTieneDatos(persona)) return;

      const clave = (campo) => `persona.${tab.key}.${indice}.${campo}`;

      if (esVacio(persona.nombreCompleto)) {
        e.add(clave("nombreCompleto"), "Ingrese los nombres completos.");
      } else {
        e.largo(clave("nombreCompleto"), persona.nombreCompleto, "Los nombres completos", LIMITES.nombreCompleto);
      }

      if (esVacio(persona.documentoIdentidad)) {
        e.add(clave("documentoIdentidad"), "Ingrese el documento de identidad.");
      } else {
        const documento = String(persona.documentoIdentidad).trim();
        e.largo(clave("documentoIdentidad"), documento, "El documento", LIMITES.documentoIdentidad);
        if (!RE_DOCUMENTO.test(documento)) {
          e.add(clave("documentoIdentidad"), "El documento solo admite letras, números y guiones (mínimo 6 caracteres).");
        } else if (documentosVistos.has(documento)) {
          e.add(clave("documentoIdentidad"), `El documento ${documento} ya está registrado en ${documentosVistos.get(documento)}.`);
        } else {
          documentosVistos.set(documento, `${tab.label} ${tab.multiple ? indice + 1 : ""}`.trim());
        }
      }

      if (!esVacio(persona.fechaNacimiento) && soloFecha(persona.fechaNacimiento) >= hoy) {
        e.add(clave("fechaNacimiento"), "La fecha de nacimiento debe ser anterior a hoy.");
      }

      e.largo(clave("licenciaConducir"), persona.licenciaConducir, "La licencia", LIMITES.licenciaConducir);
      e.largo(clave("categoria"), persona.categoria, "La categoría", LIMITES.categoria);
      e.largo(clave("diagnostico"), persona.diagnostico, "El diagnóstico", LIMITES.diagnostico);
      e.largo(clave("centroMedico"), persona.centroMedico, "El centro médico", LIMITES.centroMedico);
      e.largo(clave("placa"), persona.placa, "La placa", LIMITES.placa);

      if (!esVacio(persona.celular)) {
        e.telefono(clave("celular"), persona.celular, "El celular");
        e.largo(clave("celular"), persona.celular, "El celular", LIMITES.celular);
      }
    });
  });
}

function validarMovimientos(e, movimientos) {
  (movimientos || []).forEach((movimiento, indice) => {
    const clave = (campo) => `movimiento.${indice}.${campo}`;

    if (esVacio(movimiento.gestion)) {
      e.add(clave("gestion"), "La gestión del movimiento es obligatoria.");
    } else {
      e.largo(clave("gestion"), movimiento.gestion, "La gestión", LIMITES.gestion);
    }

    e.largo(clave("descripcion"), movimiento.descripcion, "Las acciones", LIMITES.descripcion);

    const fecha = soloFecha(movimiento.timestamp);
    const proximo = soloFecha(movimiento.proximoPaso);
    if (fecha && proximo && proximo < fecha) {
      e.add(clave("proximoPaso"), "El próximo paso no puede ser anterior a la fecha del movimiento.");
    }
  });
}

function validarDocumentos(e, documentos) {
  (documentos || []).forEach((doc, indice) => {
    const clave = `documento.${indice}`;
    const nombre = doc?.name || "";

    if (esVacio(nombre)) {
      e.add(clave, "El archivo adjunto no tiene nombre.");
      return;
    }

    const punto = nombre.lastIndexOf(".");
    const extension = punto >= 0 ? nombre.slice(punto).toLowerCase() : "";

    if (!extension || !EXTENSIONES_PERMITIDAS.includes(extension)) {
      e.add(clave, `«${nombre}» no es un tipo permitido. Se aceptan: ${EXTENSIONES_PERMITIDAS.join(", ")}.`);
    } else if (doc.size > MAX_TAMANO_ARCHIVO) {
      e.add(clave, `«${nombre}» pesa ${(doc.size / (1024 * 1024)).toFixed(1)} MB y el máximo es 10 MB.`);
    }
  });
}

function validarListaDocumentos(e, lista) {
  (lista || []).forEach((item, indice) => {
    const clave = (campo) => `listaDocumento.${indice}.${campo}`;

    if (esVacio(item.documento)) {
      e.add(clave("documento"), "Indique el nombre del documento.");
    } else {
      e.largo(clave("documento"), item.documento, "El documento", LIMITES.documento);
    }

    const recepcion = soloFecha(item.fechaRecepcion);
    const envio = soloFecha(item.fechaEnvio);
    if (recepcion && envio && envio < recepcion) {
      e.add(clave("fechaEnvio"), "La fecha de envío no puede ser anterior a la de recepción.");
    }
  });
}

// ---------------------------------------------------------------------------
// Presentación de errores
// ---------------------------------------------------------------------------

/** Devuelve el primer paso del wizard que contiene un error, o null. */
export function primerPasoConError(errores) {
  const claves = Object.keys(errores || {});
  if (!claves.length) return null;
  const pasos = claves.map((clave) => descripcionError(clave).paso);
  return Math.min(...pasos);
}

/**
 * Traduce una clave de error a algo mostrable: etiqueta, paso del wizard y
 * datos para poder saltar al campo.
 */
export function descripcionError(clave) {
  if (clave.startsWith("persona.")) {
    const [, tab, indice, campo] = clave.split(".");
    const etiqueta = ETIQUETAS_PERSONA[campo] || campo;
    const nombreTab = tab.charAt(0).toUpperCase() + tab.slice(1);
    return {
      label: `${nombreTab} ${Number(indice) + 1} · ${etiqueta}`,
      seccion: "Personas involucradas",
      paso: 2,
      focus: { tipo: "persona", tab, indice: Number(indice), campo },
    };
  }

  if (clave.startsWith("movimiento.")) {
    const [, indice, campo] = clave.split(".");
    return {
      label: `Movimiento ${Number(indice) + 1} · ${ETIQUETAS_MOVIMIENTO[campo] || campo}`,
      seccion: "Bitácora de movimientos",
      paso: 2,
      focus: { tipo: "movimiento", indice: Number(indice), campo },
    };
  }

  if (clave.startsWith("listaDocumento.")) {
    const [, indice, campo] = clave.split(".");
    return {
      label: `Documento ${Number(indice) + 1} · ${campo === "fechaEnvio" ? "Fecha de envío" : "Documento"}`,
      seccion: "Lista de documentos",
      paso: 2,
      focus: { tipo: "listaDocumento", indice: Number(indice), campo },
    };
  }

  if (clave.startsWith("documento.")) {
    const [, indice] = clave.split(".");
    return {
      label: `Adjunto ${Number(indice) + 1}`,
      seccion: "Documentos del siniestro",
      paso: 2,
      focus: { tipo: "adjunto", indice: Number(indice) },
    };
  }

  const meta = CAMPOS_META[clave];
  return {
    label: meta?.label || clave,
    seccion: meta?.paso === 1 ? "Datos generales" : "Detalles del siniestro",
    paso: meta?.paso ?? 2,
    focus: { tipo: "campo", name: clave },
  };
}

/**
 * Convierte los errores que devuelve el backend (claves con el nombre del campo
 * del DTO) a las claves que usa el formulario.
 *
 * @param {Record<string,string>} erroresBackend
 * @param {Array<{tabKey:string,indice:number}>} rastroPersonas
 *        Orden en que las personas fueron enviadas en el payload, para poder
 *        traducir personasInvolucradas[N] a la pestaña e índice correctos.
 */
export function mapearErroresBackend(erroresBackend, rastroPersonas = []) {
  const resultado = {};
  if (!erroresBackend) return resultado;

  // Campos del DTO cuyo input tiene otro nombre en el formulario.
  const equivalencias = {
    vehiculoPlaca: "vehiculoPlacaDetalleSiniestro",
    gravedad: "gravedadDetalleSiniestro",
    contactoAseguradoRyC: "ContactoAseguradoRyC",
    celular1: "ContactoAseguradoRyC",
    celular2: "ContactoAseguradoRyC",
    situacionEventoId: "estadoSiniestroId",
    situacionId: "estadoSiniestroId",
  };

  Object.entries(erroresBackend).forEach(([clave, mensaje]) => {
    const persona = clave.match(/^personasInvolucradas\[(\d+)\]\.(.+)$/);
    if (persona) {
      const posicion = Number(persona[1]);
      const campo = persona[2];
      const rastro = rastroPersonas[posicion];
      if (rastro) {
        resultado[`persona.${rastro.tabKey}.${rastro.indice}.${normalizarCampoPersona(campo)}`] = mensaje;
      } else {
        resultado[`persona.conductor.0.${normalizarCampoPersona(campo)}`] = mensaje;
      }
      return;
    }

    const seguimiento = clave.match(/^seguimientos\[(\d+)\]\.(.+)$/);
    if (seguimiento) {
      resultado[`movimiento.${seguimiento[1]}.${seguimiento[2]}`] = mensaje;
      return;
    }

    const listaDoc = clave.match(/^listaDocumentos\[(\d+)\]\.(.+)$/);
    if (listaDoc) {
      resultado[`listaDocumento.${listaDoc[1]}.${listaDoc[2]}`] = mensaje;
      return;
    }

    const adjunto = clave.match(/^documentos\[(\d+)\]\./);
    if (adjunto) {
      resultado[`documento.${adjunto[1]}`] = mensaje;
      return;
    }

    resultado[equivalencias[clave] || clave] = mensaje;
  });

  return resultado;
}

function normalizarCampoPersona(campo) {
  if (campo === "celular1") return "celular";
  return campo;
}
