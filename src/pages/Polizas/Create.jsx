import React, { useState } from "react";
import PasoCliente from "./PasoCliente";
import PasoPoliza from "./PasoPoliza";
import PasoStepper from "../../utils/Stepper";
import PasoComision from "./PasoComision";

const PASOS = [
  { label: "CLIENTE" },
  { label: "PÓLIZA" },
  { label: "COMISIÓN" },
  { label: "PRIMAS" },
  { label: "CUPONES" },
  { label: "FINAL" },
];

export default function NuevaPoliza() {
  const [pasoActual, setPasoActual] = useState(0);
  const [clienteData, setClienteData] = useState(null);
  const [polizaData, setPolizaData] = useState(null);
  const [comisionData, setComisionData] = useState(null);

  const handleBack = () => setPasoActual((p) => (p > 0 ? p - 1 : 0));
  console.log(clienteData);
  return (
    <div className="py-8 px-4 max-w-12xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Crear nueva póliza</h1>
      <PasoStepper pasoActual={pasoActual} pasos={PASOS} />

      <div className="mt-8">
        {pasoActual === 0 && (
          <PasoCliente
            onNext={(data) => {
              debugger;
              setClienteData(data);
              setPasoActual(1);
            }}
            dataInicial={clienteData}
          />
        )}

        {pasoActual === 1 && clienteData && (
          <PasoPoliza
            clienteId={clienteData.clienteId}
            onNext={(data) => {
              debugger;
              setPolizaData(data);
              setPasoActual(2);
            }}
            onBack={handleBack}
            dataInicial={polizaData}
          />
        )}
        {pasoActual === 2 && (
          <PasoComision
            onNext={(data) => {
              setComisionData(data);
              setPasoActual(3);
            }}
            onBack={handleBack}
            dataInicial={comisionData}
          />
        )}

        {/* ...continúa los pasos */}
      </div>
    </div>
  );
}
