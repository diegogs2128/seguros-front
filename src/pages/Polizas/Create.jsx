import React, { useState } from "react";
import PasoCliente from "./PasoCliente";
import PasoPoliza from "./PasoPoliza";
import PasoStepper from "../../utils/Stepper";

export default function NuevaPolizaWizard() {
  const [pasoActual, setPasoActual] = useState(0);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [datosPoliza, setDatosPoliza] = useState(null);

  // Avanzar al siguiente paso
  const handleNext = () => setPasoActual((p) => p + 1);
  const handleBack = () => setPasoActual((p) => p - 1);

  return (
    <div className="max-w-12xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Crear nueva póliza</h1>
      <PasoStepper pasoActual={pasoActual} />

      {pasoActual === 0 && (
        <PasoCliente
          clienteSeleccionado={clienteSeleccionado}
          onClienteSeleccionado={setClienteSeleccionado}
          onNext={handleNext}
        />
      )}
      {pasoActual === 1 && (
        <PasoPoliza
          clienteSeleccionado={clienteSeleccionado}
          datosPoliza={datosPoliza}
          onDatosPoliza={setDatosPoliza}
          onNext={handleNext}
          onBack={handleBack}
        />
      )}
      {/* ...otros pasos */}
    </div>
  );
}
