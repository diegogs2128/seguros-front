import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ApiService from "../../../services/api";
import Swal from "sweetalert2";
import AsyncSelect from "react-select/async";

const EMPTY_UNIDAD_FORM = {
  id: null,
  placa: "",
  marca: "",
  modelo: "",
  serie: "",
  motor: "",
  anio: "",
  idClase: "",
  idUso: "",
  valor: "",
  idBanco: "",
  idCliente: "",
};

const loadClientesOptions = async (inputValue, callback) => {
  if (!inputValue || inputValue.length < 4) {
    callback([]);
    return;
  }
  try {
    const res = await ApiService.get("/Cliente", {
      page: 1,
      pageSize: 10,
      search: inputValue,
    });
    const options = (res.data || []).map((c) => ({
      value: String(c.clienteId),
      label: `${c.razonSocial} - ${c.numeroDocumento}`,
    }));
    callback(options);
  } catch {
    callback([]);
  }
};

export function VehicularUnidadCreateModal({ open, polizaId, onClose, onSaved }) {
  const [bancos, setBancos] = useState([]);
  const [usos, setUso] = useState([]);
  const [clases, setClase] = useState([]);
  const [form, setForm] = useState(EMPTY_UNIDAD_FORM);
  const [aseguradoOption, setAseguradoOption] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY_UNIDAD_FORM);
    setAseguradoOption(null);

    const loadCatalogos = async () => {
      try {
        const [{ data: bancosData }, { data: claseData }, { data: usoData }] =
          await Promise.all([
            ApiService.get("/Banco/Obtener"),
            ApiService.get("/Clase/Obtener"),
            ApiService.get("/Uso/Obtener"),
          ]);
        setBancos(bancosData || []);
        setClase(claseData || []);
        setUso(usoData || []);
      } catch {
        setBancos([]);
        setClase([]);
        setUso([]);
      }
    };

    loadCatalogos();
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = {
      placa: "Placa",
      marca: "Marca",
      modelo: "Modelo",
      serie: "N° Serie",
      anio: "Año",
      idUso: "Uso",
      idClase: "Clase",
    };

    const missing = Object.entries(required)
      .filter(([k]) => !form[k])
      .map(([, v]) => v);
    if (missing.length) {
      Swal.fire(
        "Campos obligatorios",
        `Faltan: ${missing.join(", ")}`,
        "warning"
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        IdPoliza: polizaId ? Number(polizaId) : null,
        Placa: form.placa?.trim() || null,
        Marca: form.marca?.trim() || null,
        Modelo: form.modelo?.trim() || null,
        NumeroSerie: form.serie?.trim() || null,
        NumeroMotor: form.motor?.trim() || null,
        Anio: form.anio ? Number(form.anio) : null,
        Clase: form.idClase ? Number(form.idClase) : null,
        Uso: form.idUso ? Number(form.idUso) : null,
        Valor: form.valor ? Number(form.valor) : null,
        Endosatario: form.idBanco ? Number(form.idBanco) : null,
        DocumentoAsegurado: aseguradoOption?.value
          ? Number(aseguradoOption.value)
          : null,
      };

      await ApiService.post("/ExtractoVehiculoItem/Crear", payload);
      Swal.fire("Registrado", "Registro creado correctamente.", "success");
      await onSaved?.(payload.Placa || "");
      onClose?.();
    } catch {
      Swal.fire("Error", "No se pudo guardar el registro.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-8 shadow-2xl">
        <button
          type="button"
          className="absolute right-4 top-4 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="mb-6 text-xl font-bold text-slate-800">Crear registro</h2>
        <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Placa</label>
            <input name="placa" type="text" className="form-input w-full" value={form.placa} onChange={handleChange} placeholder="Placa" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Marca</label>
            <input name="marca" type="text" className="form-input w-full" value={form.marca} onChange={handleChange} placeholder="Marca" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Modelo</label>
            <input name="modelo" type="text" className="form-input w-full" value={form.modelo} onChange={handleChange} placeholder="Modelo" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">N° Serie</label>
            <input name="serie" type="text" className="form-input w-full" value={form.serie} onChange={handleChange} placeholder="N° Serie" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">N° Motor</label>
            <input name="motor" type="text" className="form-input w-full" value={form.motor} onChange={handleChange} placeholder="N° Motor" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Año</label>
            <input name="anio" type="text" className="form-input w-full" value={form.anio} onChange={handleChange} placeholder="Año" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Clase</label>
            <select name="idClase" className="form-select w-full" value={form.idClase} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {clases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Uso</label>
            <select name="idUso" className="form-select w-full" value={form.idUso} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {usos.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Valor</label>
            <input name="valor" type="number" className="form-input w-full" value={form.valor} onChange={handleChange} placeholder="Valor" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Endosatario</label>
            <select name="idBanco" className="form-select w-full" value={form.idBanco} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {bancos.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-500">Asegurado</label>
            <AsyncSelect
              cacheOptions
              defaultOptions={false}
              loadOptions={loadClientesOptions}
              value={aseguradoOption}
              onChange={(opt) => setAseguradoOption(opt)}
              placeholder="Buscar asegurado..."
              noOptionsMessage={() => "Escribe mínimo 4 caracteres"}
              isClearable
            />
          </div>
          <div className="mt-4 flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn bg-gray-100 text-gray-600 hover:bg-gray-200" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn bg-[#2563eb] text-white hover:bg-[#1d4ed8] disabled:opacity-60" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function VehicularUnidades({ polizaId, plantillaUrl }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [bancos, setBancos] = useState([]);
  const [usos, setUso] = useState([]);
  const [clases, setClase] = useState([]);
  const [form, setForm] = useState(EMPTY_UNIDAD_FORM);
  const [aseguradoOption, setAseguradoOption] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  const loadData = async () => {
    
    try {
      const response = await ApiService.get("/ExtractoVehiculoItem", {
        polizaId,
        page,
        pageSize,
        search,
      });
      setRows(response.data || []);
      setTotal(response.total || 0);
    } catch {
      setRows([]);
      setTotal(0);
    }
  };

  async function cargarBancos() {
    const { data } = await ApiService.get("/Banco/Obtener");
    setBancos(data || []);
  }
  async function cargarClase() {
    const { data } = await ApiService.get("/Clase/Obtener");
    setClase(data || []);
  }
  async function cargarUso() {
    const { data } = await ApiService.get("/Uso/Obtener");
    setUso(data || []);
  }

  // Unificado: value = numeroDocumento para que matchee con el submit y openEdit
  const loadClientes = loadClientesOptions;

  useEffect(() => {
    loadData();
    cargarBancos();
    cargarClase();
    cargarUso();
  }, [polizaId, page, pageSize]); // eslint-disable-line

  const openNew = () => {
    setEditingIndex(null);
    setForm(EMPTY_UNIDAD_FORM);
    setAseguradoOption(null);
    setModalOpen(true);
  };

  const openEdit = (index) => {
    const row = rows[index];
    setEditingIndex(index);

    setForm({
      id: row.id,
      placa: row.placa || "",
      marca: row.marca || "",
      modelo: row.modelo || "",
      serie: row.numeroSerie || "",
      motor: row.numeroMotor || "",
      anio: row.anio != null ? String(row.anio) : "",
      idClase: row.idClase != null ? String(row.idClase) : "",
      idUso: row.idUso != null ? String(row.idUso) : "",
      valor: row.valor != null ? String(row.valor) : "",
      idBanco: row.idBanco != null ? String(row.idBanco) : "",
      idCliente: row.idCliente != null ? String(row.idCliente) : "",
    });

    setAseguradoOption(
      row.idCliente
        ? {
            value: String(row.idCliente),
            label: row.asegurado
              ? `${row.asegurado} - ${row.idCliente}`
              : String(row.idCliente),
          }
        : null
    );

    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "¿Eliminar registro?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (res.isConfirmed) {
      await ApiService.delete(`/ExtractoVehiculoItem/Eliminar/${id}`);
      await loadData();
      Swal.fire("Eliminado", "Registro eliminado correctamente.", "success");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = {
      placa: "Placa",
      marca: "Marca",
      modelo: "Modelo",
      serie: "N° Serie",
      anio: "Año",
      idUso: "Uso",
      idClase: "Clase",
    };

    const missing = Object.entries(required)
      .filter(([k]) => !form[k])
      .map(([, v]) => v);
    if (missing.length) {
      Swal.fire(
        "Campos obligatorios",
        `Faltan: ${missing.join(", ")}`,
        "warning"
      );
      return;
    }

    try {
      const payload = {
        IdPoliza: polizaId ? Number(polizaId) : null,
        Placa: form.placa?.trim() || null,
        Marca: form.marca?.trim() || null,
        Modelo: form.modelo?.trim() || null,
        NumeroSerie: form.serie?.trim() || null,
        NumeroMotor: form.motor?.trim() || null,
        Anio: form.anio ? Number(form.anio) : null,
        Clase: form.idClase ? Number(form.idClase) : null,
        Uso: form.idUso ? Number(form.idUso) : null,
        Valor: form.valor ? Number(form.valor) : null,
        Endosatario: form.idBanco ? Number(form.idBanco) : null,
        DocumentoAsegurado: aseguradoOption?.value
          ? Number(aseguradoOption.value)
          : null,
      };

      if (editingIndex !== null) {
        payload.Id = form.id;
        await ApiService.put("/ExtractoVehiculoItem/Editar", payload);
        Swal.fire(
          "Actualizado",
          "Registro actualizado correctamente.",
          "success"
        );
      } else {
        await ApiService.post("/ExtractoVehiculoItem/Crear", payload);
        Swal.fire("Registrado", "Registro creado correctamente.", "success");
      }
      setModalOpen(false);
      setEditingIndex(null);
      await loadData();
    } catch {
      Swal.fire("Error", "No se pudo guardar el registro.", "error");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target; // value ya viene como string, ideal para los selects
    setForm((f) => ({ ...f, [name]: value }));
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const confirm = await Swal.fire({
      title: "¿Importar archivo?",
      text: `Se importará el archivo ${file.name}`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Importar",
      cancelButtonText: "Cancelar",
    });

    if (!confirm.isConfirmed) {
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("IdPoliza", polizaId);
    formData.append("Archivo", file);

    Swal.fire({
      title: "Procesando...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await ApiService.post("/ExtractoVehiculoItem/ProcesarTrama", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      Swal.fire("Importado", "Archivo importado correctamente.", "success");
      loadData();
    } catch {
      Swal.fire("Error", "No se pudo importar el archivo.", "error");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Vehicular Unidades</h1>
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={openNew}>
            Nuevo
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() =>
              navigate(`/documentos/VEHICULAR_UNIDADES/${polizaId}`)
            }>
            Documentos
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-4">
        <input
          id="excel-input"
          type="file"
          accept=".xls,.xlsx"
          className="hidden"
          onChange={handleFileUpload}
        />
        <label
          htmlFor="excel-input"
          className="btn bg-blue-600 hover:bg-blue-700 text-white cursor-pointer">
          Importar Excel
        </label>
        {plantillaUrl && (
          <a
            href={plantillaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline">
            Descargar plantilla
          </a>
        )}
      </div>

      <div className="overflow-x-auto mb-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Placa
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Marca
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Modelo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N° Serie
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                N° Motor
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Año
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Uso
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Valor
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Clase
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Endosatario
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Asegurado
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-2" colSpan={11}>
                  Sin registros
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="px-4 py-2 text-sm">{row.placa}</td>
                  <td className="px-4 py-2 text-sm">{row.marca}</td>
                  <td className="px-4 py-2 text-sm">{row.modelo}</td>
                  <td className="px-4 py-2 text-sm">{row.numeroSerie}</td>
                  <td className="px-4 py-2 text-sm">{row.numeroMotor}</td>
                  <td className="px-4 py-2 text-sm">{row.anio}</td>
                  <td className="px-4 py-2 text-sm">{row.uso}</td>
                  <td className="px-4 py-2 text-sm">{row.valor}</td>
                  <td className="px-4 py-2 text-sm">{row.clase}</td>
                  <td className="px-4 py-2 text-sm">{row.endosatario}</td>
                  <td className="px-4 py-2 text-sm">{row.asegurado}</td>
                  <td className="px-4 py-2 text-sm space-x-2">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => openEdit(idx)}>
                      Editar
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => handleDelete(row.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-2">
        <button
          className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}>
          Anterior
        </button>
        <span className="text-sm self-center">
          Página {page} de {totalPages}
        </span>
        <button
          className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}>
          Siguiente
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto p-8 relative">
            <button
              className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
              onClick={() => setModalOpen(false)}>
              ×
            </button>
            <h2 className="text-xl font-bold mb-6 text-slate-800">
              {editingIndex !== null ? "Editar" : "Crear"} registro
            </h2>

            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Placa
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.placa}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, placa: e.target.value }))
                  }
                  placeholder="Placa"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Marca
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.marca}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, marca: e.target.value }))
                  }
                  placeholder="Marca"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Modelo
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.modelo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, modelo: e.target.value }))
                  }
                  placeholder="Modelo"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  N° Serie
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.serie}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, serie: e.target.value }))
                  }
                  placeholder="N° Serie"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  N° Motor
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.motor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, motor: e.target.value }))
                  }
                  placeholder="N° Motor"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Año
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.anio}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, anio: e.target.value }))
                  }
                  placeholder="Año"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Clase</label>
                <select
                  name="idClase"
                  value={form.idClase}
                  onChange={handleChange}
                  className="form-select w-full"
                  required>
                  <option value="">Seleccione...</option>
                  {clases.map((c) => (
                    <option key={c.idClase} value={String(c.idClase)}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Uso</label>
                <select
                  name="idUso"
                  value={form.idUso}
                  onChange={handleChange}
                  className="form-select w-full"
                  required>
                  <option value="">Seleccione...</option>
                  {usos.map((c) => (
                    <option key={c.idUso} value={String(c.idUso)}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Valor
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.valor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, valor: e.target.value }))
                  }
                  placeholder="Valor"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Endosatario
                </label>
                <select
                  name="idBanco"
                  value={form.idBanco}
                  onChange={handleChange}
                  className="form-select w-full">
                  <option value="">Seleccione...</option>
                  {bancos.map((c) => (
                    <option key={c.idBanco} value={String(c.idBanco)}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Asegurado
                </label>
                <AsyncSelect
                  cacheOptions
                  defaultOptions={false}
                  loadOptions={loadClientes}
                  value={aseguradoOption}
                  onChange={(option) => {
                    setAseguradoOption(option);
                    setForm((f) => ({
                      ...f,
                      idCliente: option ? String(option.value) : "",
                    }));
                  }}
                  isClearable
                  placeholder="Buscar asegurado..."
                  noOptionsMessage={() => "No hay clientes"}
                />
              </div>

              <div className="flex justify-end gap-3 mt-8 md:col-span-2">
                <button
                  type="button"
                  className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
                  onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
