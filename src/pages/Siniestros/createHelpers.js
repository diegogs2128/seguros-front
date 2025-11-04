export const buildInitialForm = () => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    polizaId: "",
    polizaNumero: "",
    numeroCompania: "",
    numeroBroker: "",
    siniestroTipoId: "",
    causaSiniestroId: "",
    siniestroEstadoId: "",
    fechaOcurrencia: "",
    fechaAviso: "",
    fechaApertura: "",
    vehiculoPlaca: "",
    monedaId: "",
    montoDeducible: "",
    tipoDeducibleId: "",
    porcentajeDeducible: "",
    descripcionHechos: "",
    direccionSiniestro: "",
    latitud: "",
    longitud: "",
    responsableId: "",
    ajustadorExterno: false,
    prioridad: "",
    flagPosibleFraude: false,
    fechaRegistro: today,
    fechaActualizacion: "",
  };
};

export const getPolizaDisplayValue = (poliza, keyCandidates) => {
  for (const key of keyCandidates) {
    if (poliza?.[key] != null) {
      return poliza[key];
    }
  }
  return "";
};
