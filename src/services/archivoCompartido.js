// Puente en memoria para pasar un adjunto de la bandeja de correos a las pantallas
// que procesan PDF (registro de póliza, importación de liquidación). No viaja por el
// estado del router porque un File no sobrevive de forma fiable a la serialización
// del historial, y tampoco debe persistir entre recargas de la página.
//
// El archivo caduca a los pocos minutos: si el usuario navega a otra cosa y entra a
// la pantalla destino un rato después, no debe encontrarse con un PDF inesperado.

const VIGENCIA_MS = 10 * 60 * 1000;

let pendiente = null;

export const guardarArchivoCompartido = (file, destino) => {
  pendiente = { file, destino, expira: Date.now() + VIGENCIA_MS };
};

export const tomarArchivoCompartido = (destino) => {
  if (!pendiente || pendiente.destino !== destino || Date.now() > pendiente.expira) {
    return null;
  }
  const entregado = pendiente;
  pendiente = null;
  return entregado;
};
