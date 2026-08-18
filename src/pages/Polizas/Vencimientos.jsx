import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import Swal from "sweetalert2";
import {
  ArrowPathIcon,
  BellAlertIcon,
  CheckCircleIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

const formatFecha = (fecha) => {
  if (!fecha) return "—";
  return new Date(fecha).toLocaleDateString("es-PE");
};

// El color comunica la urgencia de un vistazo: rojo cuando quedan 5 días o menos,
// ámbar hasta 10, gris el resto de la ventana.
const badgeDias = (dias) => {
  if (dias <= 5) return "bg-red-100 text-red-700";
  if (dias <= 10) return "bg-amber-100 text-amber-700";
  return "bg-gray-100 text-gray-700";
};

export default function Vencimientos() {
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notificando, setNotificando] = useState(false);
  const [incluirCerradas, setIncluirCerradas] = useState(false);
  const [error, setError] = useState("");

  const cargar = async (verCerradas = incluirCerradas) => {
    setLoading(true);
    setError("");
    try {
      // Generar es idempotente: así la pantalla siempre refleja la ventana al día,
      // sin depender de que el ciclo automático ya haya corrido.
      await ApiService.post("/PolizaVencimiento/Generar");
      const resp = await ApiService.get("/PolizaVencimiento/Obtener", {
        incluirCerradas: verCerradas,
      });
      setAlertas(resp.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "No se pudieron cargar las alertas.");
    }
    setLoading(false);
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incluirCerradas]);

  const handleAtender = async (alerta) => {
    const confirmacion = await Swal.fire({
      icon: "question",
      title: "¿Marcar como atendida?",
      html: `Póliza <strong>${alerta.numero}</strong> de ${alerta.cliente || "(sin cliente)"}.<br/>La alerta dejará de aparecer como pendiente.`,
      showCancelButton: true,
      confirmButtonText: "Sí, atendida",
      cancelButtonText: "Cancelar",
    });
    if (!confirmacion.isConfirmed) return;

    try {
      const resp = await ApiService.post(
        `/PolizaVencimiento/Atender/${alerta.polizaVencimientoAvisoId}`
      );
      Swal.fire({ icon: "success", title: resp.message, timer: 1800, showConfirmButton: false });
      cargar();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "No se pudo atender",
        text: err.response?.data?.message || "Error inesperado",
      });
    }
  };

  const handleNotificar = async () => {
    setNotificando(true);
    try {
      const resp = await ApiService.post("/PolizaVencimiento/Notificar");
      const d = resp.data || {};
      Swal.fire({
        icon: d.correoEnviado ? "success" : "info",
        title: d.correoEnviado ? "Correo enviado" : "Sin envío",
        html: `${resp.message}${d.destinos ? `<br/><span style="font-size:.85em;color:#6b7280">Destinos: ${d.destinos}</span>` : ""}`,
      });
      cargar();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "No se pudo notificar",
        text: err.response?.data?.message || "Error inesperado",
      });
    }
    setNotificando(false);
  };

  const pendientes = alertas.filter((a) => a.estado === "PENDIENTE").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-violet-600">
            Pólizas
          </p>
          <h1 className="text-2xl font-semibold text-gray-900">
            Vencimientos próximos
          </h1>
          <p className="text-sm text-gray-500">
            Pólizas cuya vigencia termina dentro de la ventana de alerta. El
            sistema envía el resumen por correo de forma automática; aquí se
            gestionan y se marcan como atendidas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={incluirCerradas}
              onChange={(e) => setIncluirCerradas(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            Ver atendidas
          </label>
          <button
            type="button"
            onClick={() => cargar()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleNotificar}
            disabled={notificando || loading}
            className="inline-flex items-center gap-2 rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
          >
            <EnvelopeIcon className={`h-5 w-5 ${notificando ? "animate-pulse" : ""}`} />
            {notificando ? "Enviando..." : "Enviar correo ahora"}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-600">
        <BellAlertIcon className="h-5 w-5 text-violet-600" />
        <span>
          <strong className="text-gray-900">{pendientes}</strong> alerta(s)
          pendiente(s) de gestión
        </span>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Días</th>
              <th className="px-4 py-3">Vence</th>
              <th className="px-4 py-3">Póliza</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Compañía</th>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Notificada</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                  Cargando alertas...
                </td>
              </tr>
            ) : alertas.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                  No hay pólizas por vencer en la ventana de alerta.
                </td>
              </tr>
            ) : (
              alertas.map((a) => (
                <tr key={a.polizaVencimientoAvisoId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-1 text-xs font-bold ${badgeDias(a.diasRestantes)}`}
                    >
                      {a.diasRestantes}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatFecha(a.fechaFinVigencia)}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.numero}</td>
                  <td className="px-4 py-3 max-w-[280px] truncate" title={a.cliente}>
                    {a.cliente || "—"}
                  </td>
                  <td className="px-4 py-3 max-w-[220px] truncate" title={a.compania}>
                    {a.compania || "—"}
                  </td>
                  <td className="px-4 py-3 max-w-[180px] truncate" title={a.producto}>
                    {a.producto || "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                    {formatFecha(a.fechaNotificacion)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        a.estado === "PENDIENTE"
                          ? "bg-violet-50 text-violet-700"
                          : a.estado === "ATENDIDA"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {a.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {a.estado === "PENDIENTE" && (
                      <button
                        type="button"
                        onClick={() => handleAtender(a)}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:border-green-300 hover:text-green-700"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Atendida
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
