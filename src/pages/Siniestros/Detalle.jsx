import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  ArrowPathIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import EditSiniestroModal from "./Edit";
import DeleteSiniestroModal from "./Delete";
import {
  extractItems,
  normalizeCatalog,
  formatDate,
  formatDateTime,
  resolveLabel,
} from "./utils";
import EventosTab from "./subresources/EventosTab";
import TareasTab from "./subresources/TareasTab";
import AfectadosTab from "./subresources/AfectadosTab";
import CoberturasTab from "./subresources/CoberturasTab";
import ReservasTab from "./subresources/ReservasTab";
import PagosTab from "./subresources/PagosTab";
import RecuperosTab from "./subresources/RecuperosTab";
import TercerosTab from "./subresources/TercerosTab";
import ProveedoresTab from "./subresources/ProveedoresTab";
import NotificacionesTab from "./subresources/NotificacionesTab";

const TABS = [
  { key: "resumen", label: "Resumen" },
  { key: "eventos", label: "Eventos" },
  { key: "tareas", label: "Tareas" },
  { key: "afectados", label: "Afectados" },
  { key: "coberturas", label: "Coberturas" },
  { key: "reservas", label: "Reservas" },
  { key: "pagos", label: "Pagos" },
  { key: "recuperos", label: "Recuperos" },
  { key: "terceros", label: "Terceros" },
  { key: "proveedores", label: "Proveedores" },
  { key: "notificaciones", label: "Notificaciones" },
];

const TAB_KEYS = new Set(TABS.map((tab) => tab.key));

export default function SiniestroDetalle() {
  const { id, tab: tabParam } = useParams();
  const navigate = useNavigate();

  const [siniestro, setSiniestro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [catalogos, setCatalogos] = useState({
    estados: [],
    tipos: [],
    causas: [],
    monedas: [],
  });
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(() =>
    tabParam && TAB_KEYS.has(tabParam) ? tabParam : "resumen"
  );
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const siniestroId = useMemo(
    () =>
      siniestro?.siniestroId ??
      siniestro?.SiniestroId ??
      siniestro?.id ??
      siniestro?.Id ??
      (id ? Number(id) : null),
    [siniestro, id]
  );

  useEffect(() => {
    fetchSiniestro();
  }, [id]);

  useEffect(() => {
    cargarCatalogos();
  }, []);

  useEffect(() => {
    const normalizedTab =
      tabParam && TAB_KEYS.has(tabParam) ? tabParam : "resumen";
    setActiveTab((current) =>
      current === normalizedTab ? current : normalizedTab
    );
    if (tabParam && !TAB_KEYS.has(tabParam)) {
      navigate(`/siniestros/${id}`, { replace: true });
    }
  }, [tabParam, id, navigate]);

  const cargarCatalogos = async () => {
    setCatalogLoading(true);
    try {
      const [resEstados, resTipos, resCausas, resMonedas] = await Promise.all([
        ApiService.get("/SiniestroCatalogo/Estados", { pageSize: 200 }),
        ApiService.get("/SiniestroCatalogo/Tipos", { pageSize: 200 }),
        ApiService.get("/SiniestroCatalogo/Causas", { pageSize: 200 }),
        ApiService.get("/Moneda/Obtener"),
      ]);
      setCatalogos({
        estados: normalizeCatalog(extractItems(resEstados)),
        tipos: normalizeCatalog(extractItems(resTipos)),
        causas: normalizeCatalog(extractItems(resCausas)),
        monedas: normalizeCatalog(extractItems(resMonedas)),
      });
    } catch (err) {
      console.error("No se pudieron cargar los catálogos", err);
      setCatalogos({ estados: [], tipos: [], causas: [], monedas: [] });
    }
    setCatalogLoading(false);
  };

  const fetchSiniestro = async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const response = await ApiService.get(`/Siniestro/${id}`);
      setSiniestro(response?.data ?? response);
    } catch (err) {
      console.error("Error obteniendo siniestro", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo cargar la información del siniestro"
      );
      setSiniestro(null);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!siniestroId) return;
    try {
      await ApiService.delete(`/Siniestro/${siniestroId}`);
      setDeleteOpen(false);
      navigate("/siniestros/lista");
    } catch (err) {
      console.error("Error eliminando siniestro", err);
      alert(
        err?.response?.data?.message ||
          "No se pudo eliminar el siniestro. Intente nuevamente"
      );
    }
  };

  const getEstadoNombre = (value) =>
    catalogos.estados.find((estado) => estado.id === Number(value))?.nombre || "-";

  const getTipoNombre = (value) =>
    catalogos.tipos.find((tipo) => tipo.id === Number(value))?.nombre || "-";

  const getCausaNombre = (value) =>
    catalogos.causas.find((causa) => causa.id === Number(value))?.nombre || "-";

  const renderResumen = () => {
    if (!siniestro) return null;
    const fraude = Boolean(
      siniestro?.flagPosibleFraude ?? siniestro?.FlagPosibleFraude
    );

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <InfoItem label="Estado" value={getEstadoNombre(siniestro?.siniestroEstadoId ?? siniestro?.SiniestroEstadoId)} />
          <InfoItem
            label="Tipo"
            value={getTipoNombre(
              siniestro?.siniestroTipoId ?? siniestro?.SiniestroTipoId
            )}
          />
          <InfoItem
            label="Causa"
            value={getCausaNombre(
              siniestro?.causaSiniestroId ?? siniestro?.CausaSiniestroId
            )}
          />
          <InfoItem
            label="Póliza"
            value={
              resolveLabel(siniestro, [
                "numeroPoliza",
                "polizaNumero",
                "PolizaNumero",
                "polizaId",
                "PolizaId",
              ]) || "-"
            }
          />
          <InfoItem
            label="Número compañía"
            value={
              resolveLabel(siniestro, ["numeroCompania", "NumeroCompania"]) || "-"
            }
          />
          <InfoItem
            label="Número broker"
            value={
              resolveLabel(siniestro, ["numeroBroker", "NumeroBroker"]) || "-"
            }
          />
          <InfoItem
            label="Prioridad"
            value={resolveLabel(siniestro, ["prioridad", "Prioridad"]) || "-"}
          />
          <InfoItem
            label="Fecha ocurrencia"
            value={formatDate(
              siniestro?.fechaOcurrencia ?? siniestro?.FechaOcurrencia
            )}
          />
          <InfoItem
            label="Fecha aviso"
            value={formatDate(
              siniestro?.fechaAviso ?? siniestro?.FechaAviso
            )}
          />
          <InfoItem
            label="Fecha apertura"
            value={formatDate(
              siniestro?.fechaApertura ?? siniestro?.FechaApertura
            )}
          />
          <InfoItem
            label="Fecha cierre"
            value={formatDate(
              siniestro?.fechaCierre ?? siniestro?.FechaCierre
            )}
          />
          <InfoItem label="Fraude" value={fraude ? "Sí" : "No"} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-600 mb-1">
              Descripción de los hechos
            </h4>
            <p className="text-sm text-slate-700 whitespace-pre-line">
              {siniestro?.descripcionHechos ??
                siniestro?.DescripcionHechos ??
                "Sin descripción"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-600 mb-1">
              Dirección del siniestro
            </h4>
            <p className="text-sm text-slate-700 whitespace-pre-line">
              {siniestro?.direccionSiniestro ??
                siniestro?.DireccionSiniestro ??
                "Sin dirección"}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const handleTabChange = (key) => {
    if (!TAB_KEYS.has(key)) {
      return;
    }
    setActiveTab(key);
    if (!id) return;
    const basePath = `/siniestros/${id}`;
    const targetPath = key === "resumen" ? basePath : `${basePath}/${key}`;
    navigate(targetPath);
  };

  const renderTabContent = () => {
    if (!siniestroId) {
      return <div className="text-sm text-slate-500">Seleccione un siniestro válido.</div>;
    }

    switch (activeTab) {
      case "eventos":
        return (
          <EventosTab
            siniestroId={siniestroId}
            estados={catalogos.estados}
            onUpdated={fetchSiniestro}
          />
        );
      case "tareas":
        return <TareasTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "afectados":
        return <AfectadosTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "coberturas":
        return <CoberturasTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "reservas":
        return <ReservasTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "pagos":
        return <PagosTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "recuperos":
        return <RecuperosTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "terceros":
        return <TercerosTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "proveedores":
        return <ProveedoresTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />;
      case "notificaciones":
        return (
          <NotificacionesTab siniestroId={siniestroId} onUpdated={fetchSiniestro} />
        );
      default:
        return renderResumen();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
              onClick={() => navigate(-1)}
            >
              <ArrowLeftIcon className="w-4 h-4" /> Volver
            </button>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100 mt-2">
              Detalle del siniestro #{siniestroId ?? ""}
            </h1>
            <p className="text-sm text-slate-500">
              Consulta y administra toda la información relacionada al siniestro.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              onClick={fetchSiniestro}
            >
              <ArrowPathIcon className="w-5 h-5" /> Actualizar
            </button>
            <button
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              onClick={() => setEditOpen(true)}
              disabled={!siniestro}
            >
              <PencilSquareIcon className="w-5 h-5" /> Editar
            </button>
            <button
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              onClick={() => setDeleteOpen(true)}
              disabled={!siniestro}
            >
              <TrashIcon className="w-5 h-5" /> Eliminar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-sm text-slate-500">Cargando información...</div>
        ) : error ? (
          <div className="text-sm text-red-600">{error}</div>
        ) : (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <div className="flex gap-2 border-b border-slate-200 pb-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition ${
                      activeTab === tab.key
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                    onClick={() => handleTabChange(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div>{renderTabContent()}</div>
          </div>
        )}
      </div>

      <EditSiniestroModal
        open={editOpen}
        siniestro={siniestro}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          setEditOpen(false);
          fetchSiniestro();
        }}
      />

      <DeleteSiniestroModal
        open={deleteOpen}
        siniestro={siniestro}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="bg-slate-50 dark:bg-gray-800 rounded-xl p-4 border border-slate-100 dark:border-gray-700">
      <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">
        {label}
      </div>
      <div className="text-sm font-medium text-slate-800 dark:text-gray-100">
        {value ?? "-"}
      </div>
    </div>
  );
}
