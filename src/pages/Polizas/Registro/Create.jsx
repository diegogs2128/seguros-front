import React, { useState } from "react";
import PasoCliente from "./PasoCliente";
import PasoPoliza from "./PasoPoliza";
import PasoStepper from "../../../utils/Stepper";
import PasoComision from "./PasoComision";
import PasoPrimas from "./PasoPrimas";
import PasoCupones from "./PasoCupones";
import PasoFinal from "./PasoFinal";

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
  const [primasData, setPrimasData] = useState(null);
  const [cuponesData, setCuponesData] = useState(null);

  const handleBack = () => setPasoActual((p) => (p > 0 ? p - 1 : 0));

  return (
    <div className="py-8 px-4 max-w-12xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Crear nueva póliza</h1>
      <PasoStepper pasoActual={pasoActual} pasos={PASOS} />

      <div className="mt-8">
        {pasoActual === 0 && (
          <PasoCliente
            onNext={(data) => {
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
              setPolizaData(data);
              setPasoActual(2);
            }}
            onBack={handleBack}
            dataInicial={polizaData}
          />
        )}

        {pasoActual === 2 && polizaData && (
          <PasoComision
            onNext={(data) => {
              setPolizaData(data); // Importante: polizaData se va llenando
              setComisionData(data);
              setPasoActual(3);
            }}
            onBack={handleBack}
            dataInicial={comisionData}
            polizaData={polizaData}
          />
        )}

        {pasoActual === 3 && polizaData && (
          <PasoPrimas
            polizaData={polizaData}
            onNext={(data) => {
              setPolizaData(data); // Sigue acumulando sobre polizaData
              setPrimasData(data);
              setPasoActual(4);
            }}
            onBack={handleBack}
            dataInicial={primasData}
          />
        )}

        {pasoActual === 4 && polizaData && (
          <PasoCupones
            polizaData={polizaData}
            onNext={(data) => {
              setPolizaData(data);
              setCuponesData(data);
              setPasoActual(5);
            }}
            onBack={handleBack}
            dataInicial={cuponesData}
          />
        )}
        {pasoActual === 5 && (
          <PasoFinal
            clienteData={clienteData}
            polizaData={polizaData}
            comisionData={comisionData}
            primasData={primasData}
            cuponesData={cuponesData}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  );
}
