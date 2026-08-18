// Nivel 1 del embudo de correos: clasificación por reglas, sin IA y sin costo.
// Detecta la compañía por el dominio del remitente y la intención por palabras del
// asunto y la vista previa. Lo que las reglas no resuelvan pasará, más adelante, a un
// clasificador con modelo — pero la mayoría de los correos operativos de las compañías
// son tan estructurados que caen aquí.

const COMPANIAS = [
  { nombre: "RIMAC", dominios: ["rimac.com.pe", "rimac.com"] },
  { nombre: "Pacífico", dominios: ["pacifico.com.pe", "pacificoseguros.com"] },
  { nombre: "La Positiva", dominios: ["lapositiva.com.pe"] },
  { nombre: "MAPFRE", dominios: ["mapfre.com.pe", "mapfre.com"] },
  { nombre: "Sanitas", dominios: ["sanitas.com.pe", "sanitasperu.com"] },
  { nombre: "Crecer Seguros", dominios: ["crecerseguros.pe", "crecerseguros.com.pe"] },
  { nombre: "Protecta", dominios: ["protectasecurity.pe", "protecta.com.pe"] },
  { nombre: "AVLA", dominios: ["avla.com", "avla.pe"] },
  { nombre: "Qualitas", dominios: ["qualitas.com.pe"] },
];

// El orden importa: la primera intención cuyas palabras aparezcan gana. Liquidación va
// antes que cobranza porque sus correos suelen mencionar ambas cosas.
const INTENCIONES = [
  {
    tipo: "LIQUIDACION",
    etiqueta: "Liquidación de comisiones",
    accion: "liquidacion",
    palabras: ["liquidacion", "preliquidacion", "liquidaciones", "comisiones del mes"],
  },
  {
    tipo: "EMISION",
    etiqueta: "Emisión de póliza",
    accion: "registro-poliza",
    palabras: ["emision", "poliza emitida", "nueva poliza", "constancia de seguro", "endoso emitido"],
  },
  {
    tipo: "COBRANZA",
    etiqueta: "Cobranza",
    accion: "gestionar",
    palabras: ["aviso de cobranza", "cobranza", "cuota pendiente", "pago pendiente", "cuponera"],
  },
  {
    tipo: "VENCIMIENTO",
    etiqueta: "Vencimiento / renovación",
    accion: "vencimientos",
    palabras: ["vencimiento", "por vencer", "renovacion", "renovar poliza"],
  },
  {
    tipo: "SINIESTRO",
    etiqueta: "Siniestro",
    accion: "gestionar",
    palabras: ["siniestro", "denuncia de accidente", "robo de vehiculo"],
  },
];

// Minúsculas y sin tildes, para que "Emisión" y "emision" sean la misma palabra.
const normalizar = (texto = "") =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const dominioDe = (message) => {
  const email = message?.from?.emailAddress?.address || "";
  const arroba = email.lastIndexOf("@");
  return arroba >= 0 ? email.slice(arroba + 1).toLowerCase() : "";
};

/**
 * Clasifica un correo con las reglas. Devuelve null si no parece operativo:
 * un null aquí no es un error, es el filtro haciendo su trabajo.
 */
export function clasificarCorreo(message) {
  const dominio = dominioDe(message);
  const compania = COMPANIAS.find((c) =>
    c.dominios.some((d) => dominio === d || dominio.endsWith(`.${d}`))
  );

  const texto = normalizar(
    `${message?.subject || ""} ${message?.bodyPreview || ""}`
  );
  const intencion = INTENCIONES.find((i) =>
    i.palabras.some((p) => texto.includes(p))
  );

  // Sin compañía ni intención reconocida, el correo no es operativo para el sistema.
  if (!compania && !intencion) return null;

  return {
    compania: compania?.nombre || null,
    tipo: intencion?.tipo || null,
    etiqueta: intencion?.etiqueta || null,
    accion: intencion?.accion || null,
  };
}
