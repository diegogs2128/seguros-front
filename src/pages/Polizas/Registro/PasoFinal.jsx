import React, { useEffect, useState } from "react";
import {
  FolderIcon,
  ListBulletIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function PasoFinal({ polizaData = {}, onBack }) {
  const prima = polizaData?.primas ?? polizaData?.PolizaPrima ?? {};
  const cliente = polizaData?.cliente ?? {};
  const poliza = polizaData ?? {};
  const navigate = useNavigate();
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(true);

  const polizaId = polizaData?.polizaId || polizaData?.PolizaId;
  useEffect(() => {
    if (!polizaId) return;
    ObtenerResumen();
  }, [polizaId]);

  const ObtenerResumen = async () => {
    setLoading(true);
    try {
      const { data } = await ApiService.get("/Poliza/ObtenerResumen", {
        polizaId,
      });
      setResumen(data);
    } catch {
      setResumen(null);
    }
    setLoading(false);
  };

  const handleCerrar = async (e) => {
    e.preventDefault();
    const result = await Swal.fire({
      title: "¿Desea cerrar?",
      text: "Serás redirigido a la lista de pólizas.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, cerrar",
      cancelButtonText: "Cancelar",
    });
    if (result.isConfirmed) {
      navigate("/poliza/lista");
    }
  };
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="text-center text-lg py-8">Cargando resumen...</div>
      </div>
    );
  }

  if (!resumen) {
    return (
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="text-center text-red-600 py-8">
          No se pudo cargar el resumen.
        </div>
        <div className="flex justify-center mt-4">
          <button onClick={onBack} className="bg-gray-100 px-4 py-2 rounded">
            Volver
          </button>
        </div>
      </div>
    );
  }
  return (
    <form className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow">
        {/* === Datos de la Poliza === */}
        <div className="mb-4">
          <h2 className="text-md font-semibold mb-2 border-b">
            Datos de la Poliza
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>
              <b>Nro. Poliza</b> {resumen.numero}
            </div>
            <div>
              <b>Compañía</b> {resumen.companiaNombre}
            </div>
            <div>
              <b>Ramo</b> {resumen.ramoNombre}
            </div>
            <div>
              <b>Producto</b> {resumen.nombreProducto}
            </div>
            <div>
              <b>Contratante</b> {resumen?.cliente}
            </div>
            <div>
              <b>Vigencia Inicio</b> {resumen.fechaInicioVigencia}
            </div>
            <div>
              <b>Vigencia Final</b> {resumen.fechaFinVigencia}
            </div>
          </div>
        </div>

        {/* === Primas === */}
        <div className="mb-4">
          <h2 className="text-md font-semibold mb-2 border-b">Primas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <div>
              <b>Aviso de cobro</b> {resumen.avisoCobranza}
            </div>
            <div>
              <b>Tipo de Prima</b> {resumen.tipo}
            </div>
            <div>
              <b>Forma de Pago</b> {resumen.formaPago}
            </div>
            <div>
              <b>Prima Neta</b> {resumen.primaNeta}
            </div>
            <div>
              <b>Prima Comercial</b> {resumen.primaComercial}
            </div>
            <div>
              <b>Prima Total</b> {resumen.primaTotal}
            </div>
          </div>
        </div>

        {/* === Acciones / Iconos === */}
        <div className="flex justify-center gap-4 my-6">
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Ver documentos"
            onClick={() => navigate(`/documentos/poliza/${polizaId}`)}>
            <FolderIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Extractos"
            onClick={() => navigate(`/polizas/${polizaId}/extractos`)}>
            <ListBulletIcon className="w-6 h-6" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100"
            title="Siniestros">
            <ExclamationTriangleIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button
          type="button"
          onClick={handleCerrar}
          className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold">
          Cerrar
        </button>
      </div>
    </form>
  );
}
