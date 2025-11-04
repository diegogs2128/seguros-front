export const buildInitialForm = () => ({
  polizaId: "",
  polizaNumero: "",
  contratanteNombre: "",
  ramo: "",
  nroSec: "",
  emision: "",
  creador: "",
  ejecutivoId: "",
  nroSiniestroCompania: "",
  numeroDeclaracion: "",
  declaraBrokerFecha: "",
  emailContacto: "",
  celular1: "",
  celular2: "",
  telefono: "",
  fechaReporte: "",
  horaReporte: "",
  fechaSiniestro: "",
  horaSiniestro: "",
  vehiculoPlaca: "",
  localidad: "",
  lugarSiniestro: "",
  ejecutivoCia: "",
  causalId: "",
  comisariaId: "",
  nroDenuncia: "",
  ajustadorId: "",
  ajustadorEmail: "",
  ajustadorTelefono: "",
  tallerId: "",
  importeSiniestro: "",
  deducibleMonto: "",
  deducibleDescripcion: "",
  situacionId: "",
  situacionEventoId: "",
  situacionTextoBusq: "",
  observaciones: "",
});

export const getPolizaDisplayValue = (poliza, keyCandidates) => {
  for (const key of keyCandidates) {
    if (poliza?.[key] != null) {
      return poliza[key];
    }
  }
  return "";
};
