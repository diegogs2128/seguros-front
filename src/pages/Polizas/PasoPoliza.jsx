import React, { useState } from "react";

export default function PasoPoliza({
  clienteSeleccionado,
  datosPoliza,
  onDatosPoliza,
  onNext,
  onBack,
}) {
  const [numero, setNumero] = useState(datosPoliza?.numero || "");
  const [certificado, setCertificado] = useState(
    datosPoliza?.certificado || ""
  );
  // ...otros estados según los campos de la póliza

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí validas y "subes" los datos de la póliza
    onDatosPoliza({ numero, certificado /*, ...otros campos */ });
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4">Datos de la póliza</h2>
      {/* Puedes mostrar el cliente seleccionado arriba */}
      <div className="mb-4 text-gray-600">
        Cliente:{" "}
        <span className="font-semibold">
          {clienteSeleccionado?.razonSocial}
        </span>
      </div>
      {/* Campos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Número</label>
          <input
            className="form-input w-full"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Certificado</label>
          <input
            className="form-input w-full"
            value={certificado}
            onChange={(e) => setCertificado(e.target.value)}
          />
        </div>
        {/* ...otros campos según tus requerimientos */}
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          className="bg-gray-200 px-6 py-2 rounded"
          onClick={onBack}
        >
          Anterior
        </button>
        <button
          type="submit"
          className="bg-cyan-600 text-white px-8 py-2 rounded-lg font-semibold shadow-md hover:bg-cyan-700 transition"
        >
          Siguiente
        </button>
      </div>
    </form>
  );
}
