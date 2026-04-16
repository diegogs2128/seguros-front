const todayIsoDate = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
};

export const buildInitialForm = () => ({
  polizaId: "",
  polizaNumero: "",
  contratanteNombre: "",
  ramo: "",
  nroSec: "",
  emision: "",
  ejecutivoId: "",
  nroSiniestroCompania: "",
  numeroDeclaracion: "",
  personaDeclarante: "",
  contactoDeclarante: "",
  declaraBrokerFecha: "",
  fechaAvisoCorredor: "",
  fechaAvisoAseguradora: "",
  fechaDocCompletaSinAjustador: "",
  fechaDocCompletaConAjustador: "",
  fechaConsentimientoAseguradora: "",
  fechaPagoSiniestro: "",
  emailContacto: "",
  celular1: "",
  celular2: "",
  telefono: "",
  fechaReporte: "",
  horaReporte: "",
  fechaSiniestro: todayIsoDate(),
  horaSiniestro: "",
  vehiculoPlaca: "",
  localidad: "",
  lugarSiniestro: "",
  gravedad: "",
  ejecutivoCia: "",
  causalId: "",
  comisariaId: "",
  tipoDenuncia: "",
  nroDenuncia: "",
  ajustadorNombre: "",
  ajustadorEmail: "",
  ajustadorTelefono: "",
  tallerId: "",
  alcoholemiaId: "",
  cantidadAlcoholemia: "",
  fechaDenuncia: "",
  importeSiniestro: "",
  deducibleMonto: "",
  deducibleDescripcion: "",
  situacionEventoId: "",
  estadoSiniestroId: "",
  beneficiario: "",
  fechaPagoIndemnizacion: "",
  comentarioAviso: "",
  comentarioDenuncia: "",
  observaciones: "",
  emailRyC: "",
  ContactoAseguradoRyC: "",
  asesorReparacion: "",
  contactoReparacion: "",
  emailAsesorReparacion: "",
  montoAprobado: "",
  monedaMontoAprobado: "S/.",
  monedaDeducibleAplicado: "S/.",
  fechaSalidaUnidad: "",
  observacionesReparacion: "",
  fechaDatosTramite: "",
});

export const getPolizaDisplayValue = (poliza, keyCandidates) => {
  for (const key of keyCandidates) {
    if (poliza?.[key] != null) {
      return poliza[key];
    }
  }
  return "";
};
