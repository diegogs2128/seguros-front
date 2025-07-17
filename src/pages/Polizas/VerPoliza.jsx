import React from "react";
import {
  XMarkIcon,
  IdentificationIcon,
  DocumentCheckIcon,
  UserIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  BuildingOffice2Icon,
  ShieldCheckIcon,
  ExclamationCircleIcon,
  ListBulletIcon,
  AdjustmentsHorizontalIcon,
  ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";

function formatDate(date) {
  if (!date) return <span className="text-gray-300">—</span>;
  const d = new Date(date);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

export default function ViewPolizaModal({ open, poliza, onClose }) {
  if (!open || !poliza) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-2">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl relative border border-slate-100 p-0 overflow-x-auto">
        {/* Header */}
        <div className="flex items-center justify-between bg-blue-700 rounded-t-2xl p-4">
          <div className="flex items-center gap-2">
            <ClipboardDocumentCheckIcon className="w-6 h-6 text-white" />
            <div>
              <div className="text-[25px] text-blue-200 font-mono">
                #{poliza.numero}
              </div>
            </div>
          </div>
          <button onClick={onClose} title="Cerrar">
            <XMarkIcon className="w-6 h-6 text-blue-100 hover:text-white transition" />
          </button>
        </div>

        {/* Cliente destacado */}
        <div className="px-8 pt-6 flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-blue-600" />
          <span className="text-xs font-semibold text-gray-500">Cliente:</span>
          <span className="ml-2 px-4 py-1 bg-blue-50 text-blue-900 font-bold text-base rounded-full break-all">
            {poliza.razonSocial || <span className="text-gray-300">—</span>}
          </span>
        </div>

        {/* Contenido principal */}
        <div className="px-8 pb-2 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-8">
            {/* Columna 1 */}
            <DetailRow
              icon={<IdentificationIcon className="w-4 h-4" />}
              label="Certificado"
              value={poliza.certificado}
            />
            <DetailRow
              icon={<BuildingOffice2Icon className="w-4 h-4" />}
              label="Compañía"
              value={poliza.companiaNombre}
            />
            <DetailRow
              icon={<DocumentCheckIcon className="w-4 h-4" />}
              label="Producto"
              value={poliza.nombreProducto}
            />
            <DetailRow
              icon={<CurrencyDollarIcon className="w-4 h-4" />}
              label="Moneda"
              value={poliza.moneda}
            />
            <DetailRow
              icon={<UserIcon className="w-4 h-4" />}
              label="Ejecutivo"
              value={poliza.ejecutivo}
            />
            <DetailRow
              icon={<ListBulletIcon className="w-4 h-4" />}
              label="Ramo"
              value={poliza.ramoNombre}
            />
            <DetailRow
              icon={<ShieldCheckIcon className="w-4 h-4" />}
              label="Garantía"
              value={poliza.garantia}
            />
            <DetailRow
              icon={<AdjustmentsHorizontalIcon className="w-4 h-4" />}
              label="Tipo Vigencia"
              value={poliza.tipoVigencia}
            />
            <DetailRow
              icon={<ExclamationCircleIcon className="w-4 h-4 text-blue-500" />}
              label="Estado"
              value={
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500 inline-block"></span>
                  <span className="break-all">
                    {poliza.polizaEstado || (
                      <span className="text-gray-300">—</span>
                    )}
                  </span>
                </span>
              }
            />
            <DetailRow
              icon={<ShieldCheckIcon className="w-4 h-4" />}
              label="Activo"
              value={
                <span
                  className={`inline-block px-2 py-0.5 text-xs rounded-full font-semibold ${
                    poliza.activo
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {poliza.activo ? "Activo" : "Inactivo"}
                </span>
              }
            />
          </div>

          {/* Línea divisoria */}
          <hr className="my-4 border-gray-200" />

          {/* Fechas, alineadas tipo ficha */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-6 mb-2 text-[13px]">
            <DateRow
              label="Inicio Vigencia"
              value={formatDate(poliza.fechaInicioVigencia)}
            />
            <DateRow
              label="Fin Vigencia"
              value={formatDate(poliza.fechaFinVigencia)}
            />
            <DateRow
              label="Solicitud"
              value={formatDate(poliza.fechaSolicitud)}
            />
            <DateRow
              label="Aceptación"
              value={formatDate(poliza.fechaAceptacion)}
            />
            <DateRow label="Entrega" value={formatDate(poliza.fechaEntrega)} />
          </div>

          {/* Descripción */}
          <div className="mt-3">
            <div className="text-xs font-semibold text-gray-500 mb-1">
              Descripción
            </div>
            <div className="bg-slate-50 p-2 rounded text-sm min-h-[32px] text-gray-700 italic break-words">
              {poliza.descripcion ? (
                poliza.descripcion
              ) : (
                <span className="text-gray-400">Sin descripción</span>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2"
            >
              <XMarkIcon className="w-4 h-4 inline" /> Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Fila de detalle alineada, ahora con salto de línea si es necesario
function DetailRow({ label, value, icon }) {
  return (
    <div className="flex items-center gap-2 min-h-[24px] py-0.5">
      {icon && <span>{icon}</span>}
      <span className="text-xs font-semibold text-gray-500 min-w-[95px]">
        {label}:
      </span>
      <span className="text-sm text-gray-800 break-words">
        {value || <span className="text-gray-300">—</span>}
      </span>
    </div>
  );
}

// Fila de fecha simple y alineada
function DateRow({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <CalendarIcon className="w-4 h-4 text-blue-600" />
      <span className="text-xs font-semibold text-gray-500 min-w-[90px]">
        {label}:
      </span>
      <span className="text-sm text-gray-800">{value}</span>
    </div>
  );
}
