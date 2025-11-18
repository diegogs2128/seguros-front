import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";
import CreateSiniestroModal from "./Create";
import CreateSiniestroWizard from "./CreateWizard";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function SiniestroList() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [estadoId, setEstadoId] = useState("");
  const [situacionId, setSituacionId] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [estados, setEstados] = useState([]);
  const [situaciones, setSituaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [wizardPoliza, setWizardPoliza] = useState(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / (pageSize || 1))),
    [total, pageSize]
  );

  const fetchCatalogos = useCallback(async () => {
    try {
      const [resEstados, resSituaciones] = await Promise.all([
        ApiService.get("/SiniestroEstado", {
          page: 1,
          pageSize: 200,
          search: null,
        }),
        ApiService.get("/SiniestroSituacion", {
          page: 1,
          pageSize: 200,
          search:null,
        }),
      ]);
      setEstados(resEstados.data || []);
      setSituaciones(resSituaciones.data || []);
    } catch (err) {
      console.error("Error cargando catálogos de siniestro", err);
      setEstados([]);
      setSituaciones([]);
    }
  }, []);

  const fetchSiniestros = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ApiService.get("/Siniestro", {
        page,
        pageSize,
        search: search || null,
        estadoId: estadoId || null,
        situacionId: situacionId || null,
        fechaDesde: fechaDesde || null,
        fechaHasta: fechaHasta || null,
      });
      setItems(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      console.error("Error listando siniestros", err);
      setItems([]);
      setTotal(0);
      setError(
        err?.response?.data?.message ||
          "No se pudieron cargar los siniestros. Intente nuevamente"
      );
    }
    setLoading(false);
  }, [estadoId, fechaDesde, fechaHasta, page, pageSize, search, situacionId]);

  useEffect(() => {
    fetchCatalogos();
  }, [fetchCatalogos]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchSiniestros();
    }, 300);
    return () => clearTimeout(timeout);
  }, [fetchSiniestros]);

  const handleResetFilters = () => {
    setSearch("");
    setEstadoId("");
    setSituacionId("");
    setFechaDesde("");
    setFechaHasta("");
    setPage(1);
  };

  const handleWizardSaved = useCallback(() => {
    setWizardPoliza(null);
    fetchSiniestros();
  }, [fetchSiniestros]);

  if (wizardPoliza) {
    return (
      <CreateSiniestroWizard
        poliza={wizardPoliza}
        onCancel={() => setWizardPoliza(null)}
        onSaved={handleWizardSaved}
      />
    );
  }

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-900">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Siniestros
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Consulta y gestiona los siniestros registrados.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            onClick={fetchSiniestros}
            disabled={loading}
          >
            <ArrowPathIcon className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166b79]"
            onClick={() => setModalOpen(true)}
          >
            <PlusIcon className="h-5 w-5" /> Nuevo siniestro
          </button>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <FunnelIcon className="h-4 w-4" /> Filtros
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
              <MagnifyingGlassIcon className="h-5 w-5" />
            </span>
            <input
              type="text"
              className="form-input w-full border border-slate-200 pl-10"
              placeholder="Buscar por número, contratante o placa"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">
              Estado
            </label>
            <select
              className="form-select w-full"
              value={estadoId}
              onChange={(e) => {
                setEstadoId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos</option>
              {estados.map((estado) => (
                <option
                  key={estado.estadoSiniestroId}
                  value={estado.estadoSiniestroId}
                >
                  {estado.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-600">
              Situación
            </label>
            <select
              className="form-select w-full"
              value={situacionId}
              onChange={(e) => {
                setSituacionId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas</option>
              {situaciones.map((situacion) => (
                <option
                  key={situacion.situacionEventoId}
                  value={situacion.situacionEventoId}
                >
                  {situacion.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Fecha siniestro desde
              </label>
              <input
                type="date"
                className="form-input w-full"
                value={fechaDesde}
                onChange={(e) => {
                  setFechaDesde(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Fecha siniestro hasta
              </label>
              <input
                type="date"
                className="form-input w-full"
                value={fechaHasta}
                onChange={(e) => {
                  setFechaHasta(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Los filtros se aplican automáticamente al modificar los valores.
          </p>
          <button
            type="button"
            className="text-sm font-medium text-[#1e8b9c] hover:text-[#166b79]"
            onClick={handleResetFilters}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full divide-y divide-slate-200 bg-white text-sm dark:divide-slate-700 dark:bg-slate-900">
            <thead className="bg-slate-100 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 text-left">N° interno</th>
                <th className="px-4 py-3 text-left">N° CIA</th>
                <th className="px-4 py-3 text-left">Contratante</th>
                <th className="px-4 py-3 text-left">Placa</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Situación</th>
                <th className="px-4 py-3 text-left">Fecha siniestro</th>
                <th className="px-4 py-3 text-left">Fecha reporte</th>
                <th className="px-4 py-3 text-left">Emisión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    Cargando siniestros...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No se encontraron siniestros con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.siniestroId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">
                      {item.nroSec || item.siniestroId}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">
                      {item.nroSiniestroCompania}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {item.contratanteNombre || "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {item.placa || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {item.estadoNombre ? (
                        <span className="inline-flex items-center rounded-full bg-[#d1ecef] px-3 py-1 text-xs font-semibold text-[#166b79] dark:bg-[#1e8b9c]/20 dark:text-[#a7dbe2]">
                          {item.estadoNombre}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-700/50 dark:text-slate-200">
                          Sin estado
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {item.situacionNombre || "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {formatDate(item.fechaSiniestro)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {formatDate(item.fechaReporte)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {formatDate(item.emision)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <span>Registros por página</span>
          <select
            className="form-select w-24"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value) || 20);
              setPage(1);
            }}
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span>
            Página {page} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1 || loading}
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex items-center rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages || loading}
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div>
          Mostrando {items.length ? (page - 1) * pageSize + 1 : 0} -
          {" "}
          {items.length
            ? Math.min(total, (page - 1) * pageSize + items.length)
            : 0} de {total} siniestros
        </div>
      </div>

      <CreateSiniestroModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onLookupSuccess={(poliza) => {
          setModalOpen(false);
          setWizardPoliza(poliza);
        }}
      />
    </div>
  );
}
