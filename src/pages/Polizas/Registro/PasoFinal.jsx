import React from "react";
import {
  FolderIcon,
  ListBulletIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";
// Puedes cambiar los íconos por los que tú uses

export default function PasoFinal({ polizaData = {}, onBack, onNext }) {
  const prima = polizaData?.primas ?? polizaData?.PolizaPrima ?? {};
  const cliente = polizaData?.cliente ?? {};
  const poliza = polizaData ?? {};

  // Puedes adaptar estos nombres según tus propiedades reales

  const handleGuardar = async (e) => {
    e.preventDefault();
    // Confirmación simple (puedes cambiar por sweetalert2 si prefieres)
    if (window.confirm("¿Está seguro que desea guardar la póliza?")) {
      // Aquí podrías hacer un llamado a API real si quieres
      onNext(polizaData); // Siguiente paso (pantalla resumen final, etc.)
    }
  };

  return (
    <form onSubmit={handleGuardar} className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow">
        {/* === Datos de la Poliza === */}
        <div className="mb-4">
          <h2 className="text-md font-semibold mb-2 border-b">
            Datos de la Poliza
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>
              <b>Nro. Poliza</b> {poliza.nroPoliza}
            </div>
            <div>
              <b>Compañía</b> {poliza.companiaNombre}
            </div>
            <div>
              <b>Ramo</b> {poliza.ramoNombre}
            </div>
            <div>
              <b>Producto</b> {poliza.productoNombre}
            </div>
            <div>
              <b>Contratante</b> {cliente?.razonSocial}
            </div>
            <div>
              <b>Vigencia Inicio</b> {prima.inicioVigencia}
            </div>
            <div>
              <b>Vigencia Final</b> {prima.finVigencia}
            </div>
          </div>
        </div>

        {/* === Primas === */}
        <div className="mb-4">
          <h2 className="text-md font-semibold mb-2 border-b">Primas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>
              <b>Aviso de cobro</b> {prima.nroDocumento}
            </div>
            <div>
              <b>Tipo de Prima</b> {prima.tipoNombre ?? poliza.tipoNombre}
            </div>
            <div>
              <b>Forma de Pago</b>{" "}
              {prima.formaPagoNombre ?? poliza.formaPagoNombre}
            </div>
            <div>
              <b>Prima Neta</b> {prima.primaNeta}
            </div>
            <div>
              <b>Prima Comercial</b> {prima.primaComercial}
            </div>
            <div>
              <b>Prima Total</b> {prima.primaTotal}
            </div>
          </div>
        </div>

        {/* === Acciones / Iconos === */}
        <div className="flex justify-center gap-4 my-6">
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Ver documentos"
          >
            <FolderIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Ver listado"
          >
            <ListBulletIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Validaciones"
          >
            <ExclamationTriangleIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Resumen"
          >
            <ClipboardDocumentListIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          type="button"
          className="px-5 py-2 rounded bg-gray-200 hover:bg-gray-300"
          onClick={onBack}
        >
          Anterior
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold"
        >
          Guardar póliza
        </button>
      </div>
    </form>
  );
}
