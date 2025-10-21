import React, { useEffect, useMemo, useState } from "react";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import ApiService from "../../services/api";
import CreateSiniestroModal from "./Create";
import EditSiniestroModal from "./Edit";
import DeleteSiniestroModal from "./Delete";
import {
  extractItems,
  extractTotal,
  normalizeCatalog,
  formatDate,
  resolveLabel,
} from "./utils";

export default function Siniestros() {
  const navigate = useNavigate();
  const [siniestros, setSiniestros] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [tipoFilter, setTipoFilter] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [estados, setEstados] = useState([]);
  const [tipos, setTipos] = useState([]);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSiniestro, setSelectedSiniestro] = useState(null);

  useEffect(() => {
    cargarCatalogos();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSiniestros();
    }, 400);
    return () => clearTimeout(timer);
  }, [search, estadoFilter, tipoFilter, desde, hasta, page, pageSize]);

  const cargarCatalogos = async () => {
    try {
      const [resEstados, resTipos] = await Promise.all([
        ApiService.get("/SiniestroCatalogo/Estados", { pageSize: 200 }),
        ApiService.get("/SiniestroCatalogo/Tipos", { pageSize: 200 }),
      ]);
      setEstados(normalizeCatalog(extractItems(resEstados)));
      setTipos(normalizeCatalog(extractItems(resTipos)));
    } catch (error) {
      console.error("Error cargando catálogos de siniestros", error);
      setEstados([]);
      setTipos([]);
    }
  };

  const fetchSiniestros = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        pageSize,
      };
      if (search) params.search = search;
      if (estadoFilter) params.estadoId = Number(estadoFilter);
      if (tipoFilter) params.tipoId = Number(tipoFilter);
      if (desde) params.desde = desde;
      if (hasta) params.hasta = hasta;

      const response = await ApiService.get("/Siniestro", params);
      const items = extractItems(response);
      setSiniestros(items);
      setTotal(extractTotal(response, items.length));
    } catch (error) {
      console.error("Error al obtener siniestros", error);
      setSiniestros([]);
      setTotal(0);
    }
    setLoading(false);
  };

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((total || 0) / pageSize)),
    [total, pageSize]
  );

  const handleOpenEdit = (siniestro) => {
    setSelectedSiniestro(siniestro);
    setEditModalOpen(true);
  };

  const handleOpenDelete = (siniestro) => {
    setSelectedSiniestro(siniestro);
    setDeleteModalOpen(true);
  };

  const handleDeleted = async () => {
    if (!selectedSiniestro) return;
    try {
      const id =
        selectedSiniestro.siniestroId ??
        selectedSiniestro.SiniestroId ??
        selectedSiniestro.id ??
        selectedSiniestro.Id;
      if (id == null) throw new Error("Identificador no disponible");
      await ApiService.delete(`/Siniestro/${id}`);
      setDeleteModalOpen(false);
      setSelectedSiniestro(null);
      fetchSiniestros();
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          error?.message ||
          "No se pudo eliminar el siniestro"
      );
    }
  };

  const resetFilters = () => {
    setSearch("");
    setEstadoFilter("");
    setTipoFilter("");
    setDesde("");
    setHasta("");
    setPage(1);
  };

  const getEstadoNombre = (siniestro) => {
    const label =
      resolveLabel(siniestro, [
        "siniestroEstadoNombre",
        "estadoNombre",
        "estado",
        "estadoDescripcion",
        "estado",
      ]) ??
      estados.find(
        (estado) =>
          estado.id ===
          (siniestro.siniestroEstadoId ??
            siniestro.estadoId ??
            siniestro.SiniestroEstadoId)
      )?.nombre;
    return label || "-";
  };

  const getTipoNombre = (siniestro) => {
    const label =
      resolveLabel(siniestro, [
        "siniestroTipoNombre",
        "tipoNombre",
        "tipo",
        "tipoDescripcion",
      ]) ??
      tipos.find(
        (tipo) =>
          tipo.id ===
          (siniestro.siniestroTipoId ??
            siniestro.tipoId ??
            siniestro.SiniestroTipoId)
      )?.nombre;
    return label || "-";
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
            Siniestros
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Administra y da seguimiento a los siniestros reportados.
          </p>
        </div>
        <button
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          onClick={() => setCreateModalOpen(true)}
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo siniestro
        </button>
      </div>

      <div className="space-y-4 mb-6">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <MagnifyingGlassIcon className="h-5 w-5" />
          </span>
          <input
            type="text"
            placeholder="Buscar por número, póliza o descripción"
            className="form-input w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Estado
            </label>
            <select
              value={estadoFilter}
              onChange={(e) => {
                setEstadoFilter(e.target.value);
                setPage(1);
              }}
              className="form-select w-full"
            >
              <option value="">Todos</option>
              {estados.map((estado) => (
                <option key={estado.id} value={estado.id}>
                  {estado.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Tipo
            </label>
            <select
              value={tipoFilter}
              onChange={(e) => {
                setTipoFilter(e.target.value);
                setPage(1);
              }}
              className="form-select w-full"
            >
              <option value="">Todos</option>
              {tipos.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Desde
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={desde}
              onChange={(e) => {
                setDesde(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-gray-300 mb-1">
              Hasta
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={hasta}
              onChange={(e) => {
                setHasta(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-end">
            <button
              className="w-full md:w-auto px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              onClick={resetFilters}
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Siniestro
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Póliza
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Tipo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Estado
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Fecha ocurrencia
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Prioridad
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                Fraude
              </th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  Cargando siniestros...
                </td>
              </tr>
            ) : siniestros.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  No se encontraron siniestros con los filtros aplicados.
                </td>
              </tr>
            ) : (
              siniestros.map((siniestro) => {
                const id =
                  siniestro.siniestroId ??
                  siniestro.SiniestroId ??
                  siniestro.id ??
                  siniestro.Id;
                const poliza =
                  resolveLabel(siniestro, [
                    "numeroPoliza",
                    "polizaNumero",
                    "poliza",
                    "polizaId",
                    "PolizaId",
                  ]) ?? "-";
                const fraude =
                  siniestro.flagPosibleFraude ??
                  siniestro.FlagPosibleFraude ??
                  false;
                return (
                  <tr
                    key={id}
                    className="hover:bg-slate-50 dark:hover:bg-gray-800 transition"
                  >
                    <td className="px-4 py-2">
                      <div className="font-semibold text-slate-700 dark:text-gray-200">
                        {resolveLabel(siniestro, [
                          "numeroCompania",
                          "numeroBroker",
                          "numeroSiniestro",
                          "codigo",
                          "Codigo",
                        ]) ?? `#${id}`}
                      </div>
                      <div className="text-xs text-gray-500">
                        ID: {id ?? "-"}
                      </div>
                    </td>
                    <td className="px-4 py-2">{poliza}</td>
                    <td className="px-4 py-2">{getTipoNombre(siniestro)}</td>
                    <td className="px-4 py-2">{getEstadoNombre(siniestro)}</td>
                    <td className="px-4 py-2">{formatDate(siniestro.fechaOcurrencia ?? siniestro.FechaOcurrencia)}</td>
                    <td className="px-4 py-2">
                      {resolveLabel(siniestro, [
                        "prioridad",
                        "Prioridad",
                      ]) || "-"}
                    </td>
                    <td className="px-4 py-2">
                      {fraude ? (
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-600">
                          Sí
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-600">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 flex gap-2 justify-end">
                      <button
                        className="p-1 rounded hover:bg-emerald-100 text-emerald-600"
                        title="Ver detalle"
                        onClick={() => navigate(`/siniestros/${id}`)}
                      >
                        <EyeIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-blue-100 text-blue-600"
                        title="Editar siniestro"
                        onClick={() => handleOpenEdit(siniestro)}
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-red-100 text-red-500"
                        title="Eliminar siniestro"
                        onClick={() => handleOpenDelete(siniestro)}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Registros por página</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="form-select w-24"
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-300">
            Página {page} de {totalPages}
          </span>
          <button
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={page >= totalPages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>

      <CreateSiniestroModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSaved={() => {
          setCreateModalOpen(false);
          setPage(1);
          fetchSiniestros();
        }}
      />

      <EditSiniestroModal
        open={editModalOpen}
        siniestro={selectedSiniestro}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedSiniestro(null);
        }}
        onSaved={() => {
          setEditModalOpen(false);
          setSelectedSiniestro(null);
          fetchSiniestros();
        }}
      />

      <DeleteSiniestroModal
        open={deleteModalOpen}
        siniestro={selectedSiniestro}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelectedSiniestro(null);
        }}
        onConfirm={handleDeleted}
      />
    </div>
  );
}
