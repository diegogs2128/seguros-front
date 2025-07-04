import React, { useState, useEffect, useRef } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function EditCliente({ open, onClose, onSave, cliente }) {
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [ejecutivos, setEjecutivos] = useState([]);
  const [form, setForm] = useState({
    ClienteId: "",
    TipoDocumentoId: "",
    NumeroDocumento: "",
    RazonSocial: "",
    TipoPersona: "",
    Direccion: "",
    DepartamentoId: "",
    ProvinciaId: "",
    DistritoId: "",
    Telefono: "",
    Email: "",
    Contacto1: "",
    EmailContacto1: "",
    TelefonoContacto1: "",
    Contacto2: "",
    EmailContacto2: "",
    TelefonoContacto2: "",
    Ejecutivo1Id: "",
    Ejecutivo2Id: "",
    SubAgenteId: "",
    Activo: true,
    UsuarioActualizacionId: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef();

  useEffect(() => {
    if (!open || !cliente) return;
    cargarTiposDocumento();
    cargarDepartamentos();
    cargarEjecutivos();
    cargarClientes(cliente.clienteId);
    debugger;
    if (cliente.departamentoId) cargarProvincias(cliente.departamentoId);
    if (cliente.provinciaId) cargarDistritos(cliente.provinciaId);
    if (modalRef.current) setTimeout(() => modalRef.current.focus(), 100);
  }, [open, cliente]);

  useEffect(() => {
    if (form.DepartamentoId) cargarProvincias(form.DepartamentoId);
    else {
      setProvincias([]);
      setDistritos([]);
    }
    setForm((f) => ({ ...f, ProvinciaId: "", DistritoId: "" }));
  }, [form.DepartamentoId]);

  useEffect(() => {
    if (form.ProvinciaId) cargarDistritos(form.ProvinciaId);
    else setDistritos([]);
    setForm((f) => ({ ...f, DistritoId: "" }));
  }, [form.ProvinciaId]);

  async function cargarTiposDocumento() {
    const { data } = await ApiService.get("/TipoDocumento");
    setTiposDocumento(data);
  }
  async function cargarDepartamentos() {
    const { data } = await ApiService.get("/Departamento/Obtener");
    setDepartamentos(data);
  }
  async function cargarProvincias(departamentoId) {
    const { data } = await ApiService.get(
      `/Provincia/Obtener?departamentoId=${departamentoId}`
    );
    setProvincias(data);
  }

  const cargarClientes = async (clienteId) => {
    const result = await ApiService.get(
      `/Cliente/Obtener?clienteId=${clienteId}`
    );
    const resp = result.data;
    setForm({
      ClienteId: resp.clienteId,
      TipoDocumentoId: resp.tipoDocumentoId ?? "",
      NumeroDocumento: resp.numeroDocumento ?? "",
      RazonSocial: resp.razonSocial ?? "",
      TipoPersona: resp.tipoPersona ?? "",
      Direccion: resp.direccion ?? "",
      DepartamentoId: resp.departamentoId === 0 ? null : resp.departamentoId,
      ProvinciaId: resp.provinciaId === 0 ? null : resp.provinciaId,
      DistritoId: resp.distritoId === 0 ? null : resp.distritoId,
      Telefono: resp.telefono ?? "",
      Email: resp.email ?? "",
      Contacto1: resp.contacto1 ?? "",
      EmailContacto1: resp.emailContacto1 ?? "",
      TelefonoContacto1: resp.telefonoContacto1 ?? "",
      Contacto2: resp.contacto2 ?? "",
      EmailContacto2: resp.emailContacto2 ?? "",
      TelefonoContacto2: resp.telefonoContacto2 ?? "",
      Ejecutivo1Id: resp.ejecutivo1Id === 0 ? null : resp.ejecutivo1Id,
      Ejecutivo2Id: resp.ejecutivo2Id === 0 ? null : resp.ejecutivo2Id,
      SubAgenteId: resp.subAgenteId === 0 ? null : resp.subAgenteId,
      Activo: resp.activo ?? true,
    });
  };

  async function cargarDistritos(provinciaId) {
    const { data } = await ApiService.get(
      `/Distrito/Obtener?provinciaId=${provinciaId}`
    );
    setDistritos(data);
  }
  async function cargarEjecutivos() {
    const { data } = await ApiService.get("/Trabajador/ObtenerComerciales");
    setEjecutivos(data);
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "DepartamentoId" ? { ProvinciaId: "", DistritoId: "" } : {}),
      ...(name === "ProvinciaId" ? { DistritoId: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.TipoDocumentoId || !form.NumeroDocumento || !form.RazonSocial) {
      setError("Complete todos los campos obligatorios.");
      return;
    }
    setLoading(true);
    try {
      const data = {
        ...form,
        ClienteId: form.ClienteId,
        TipoDocumentoId: Number(form.TipoDocumentoId) || 0,
        NumeroDocumento: form.NumeroDocumento || "",
        RazonSocial: form.RazonSocial || "",
        TipoPersona: form.TipoPersona || "",
        Direccion: form.Direccion || "",
        DepartamentoId: Number(form.DepartamentoId) || 0,
        ProvinciaId: Number(form.ProvinciaId) || 0,
        DistritoId: Number(form.DistritoId) || 0,
        Telefono: form.Telefono || "",
        Email: form.Email || "",
        Contacto1: form.Contacto1 || "",
        EmailContacto1: form.EmailContacto1 || "",
        TelefonoContacto1: form.TelefonoContacto1 || "",
        Contacto2: form.Contacto2 || "",
        EmailContacto2: form.EmailContacto2 || "",
        TelefonoContacto2: form.TelefonoContacto2 || "",
        Ejecutivo1Id: form.Ejecutivo1Id ? Number(form.Ejecutivo1Id) : null,
        Ejecutivo2Id: form.Ejecutivo2Id ? Number(form.Ejecutivo2Id) : null,
        SubAgenteId: form.SubAgenteId ? Number(form.SubAgenteId) : 0,
        Activo: !!form.Activo,
      };
      await ApiService.put("/Cliente/Editar", data);
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar");
    }
    setLoading(false);
  };

  if (!open || !cliente) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[97vh] outline-none border border-blue-100"
        style={{ minHeight: 0 }}
      >
        {/* HEADER */}
        <div className="flex justify-between items-center border-b px-8 py-5 sticky top-0 bg-white dark:bg-gray-900 z-10 rounded-t-2xl">
          <h2 className="text-2xl font-semibold text-blue-700 dark:text-blue-200 tracking-tight">
            Editar Cliente
          </h2>
          <button
            onClick={onClose}
            className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full transition"
            aria-label="Cerrar"
          >
            <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        {/* FORMULARIO */}
        <form
          id="cliente-edit-form"
          onSubmit={handleSubmit}
          className="overflow-y-auto px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4"
          style={{ flex: 1, minHeight: 0 }}
        >
          {/* Datos Generales */}
          <div className="col-span-1 md:col-span-2 mb-2">
            <span className="font-semibold text-gray-700 dark:text-gray-200 text-base border-l-4 pl-2 border-blue-400">
              Datos Generales
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Tipo de Documento *
            </label>
            <select
              name="TipoDocumentoId"
              value={form.TipoDocumentoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione tipo de documento</option>
              {tiposDocumento.map((td) => (
                <option key={td.id} value={td.id}>
                  {td.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              N° Documento *
            </label>
            <input
              type="text"
              name="NumeroDocumento"
              value={form.NumeroDocumento}
              onChange={handleChange}
              className="form-input w-full"
              required
              placeholder="Ingrese número de documento"
              readOnly // Quita esto si quieres permitir edición
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Razón Social *
            </label>
            <input
              type="text"
              name="RazonSocial"
              value={form.RazonSocial}
              onChange={handleChange}
              className="form-input w-full"
              required
              placeholder="Nombre o razón social"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Tipo Persona *
            </label>
            <select
              name="TipoPersona"
              value={form.TipoPersona}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione tipo de persona</option>
              <option value="J">Jurídica</option>
              <option value="N">Natural</option>
            </select>
          </div>
          {/* Dirección */}
          <div className="col-span-1 md:col-span-2 mt-2 mb-1">
            <span className="font-semibold text-gray-700 dark:text-gray-200 text-base border-l-4 pl-2 border-blue-400">
              Dirección y Ubicación
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Dirección</label>
            <input
              type="text"
              name="Direccion"
              value={form.Direccion}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Dirección del cliente"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Departamento
            </label>
            <select
              name="DepartamentoId"
              value={form.DepartamentoId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione departamento</option>
              {departamentos.map((dep) => (
                <option key={dep.departamentoId} value={dep.departamentoId}>
                  {dep.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Provincia</label>
            <select
              name="ProvinciaId"
              value={form.ProvinciaId}
              onChange={handleChange}
              className="form-select w-full"
              disabled={!form.DepartamentoId}
            >
              <option value="">Seleccione provincia</option>
              {provincias.map((prov) => (
                <option key={prov.provinciaId} value={prov.provinciaId}>
                  {prov.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Distrito</label>
            <select
              name="DistritoId"
              value={form.DistritoId}
              onChange={handleChange}
              className="form-select w-full"
              disabled={!form.ProvinciaId}
            >
              <option value="">Seleccione distrito</option>
              {distritos.map((dist) => (
                <option key={dist.distritoId} value={dist.distritoId}>
                  {dist.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Teléfono y Email */}
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input
              type="text"
              name="Telefono"
              value={form.Telefono}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Teléfono fijo o móvil"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="Email"
              value={form.Email}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Correo electrónico"
            />
          </div>
          {/* Contacto 1 */}
          <div className="col-span-1 md:col-span-2 mt-2 mb-1">
            <span className="font-semibold text-gray-700 dark:text-gray-200 text-base border-l-4 pl-2 border-blue-400">
              Contacto Principal
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Nombre contacto 1
            </label>
            <input
              type="text"
              name="Contacto1"
              value={form.Contacto1}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Nombre completo"
            />
            <input
              type="email"
              name="EmailContacto1"
              value={form.EmailContacto1}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Email contacto 1"
            />
            <input
              type="text"
              name="TelefonoContacto1"
              value={form.TelefonoContacto1}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Teléfono contacto 1"
            />
          </div>
          {/* Contacto 2 */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Nombre contacto 2
            </label>
            <input
              type="text"
              name="Contacto2"
              value={form.Contacto2}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Nombre completo"
            />
            <input
              type="email"
              name="EmailContacto2"
              value={form.EmailContacto2}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Email contacto 2"
            />
            <input
              type="text"
              name="TelefonoContacto2"
              value={form.TelefonoContacto2}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Teléfono contacto 2"
            />
          </div>
          {/* Ejecutivos */}
          <div className="col-span-1 md:col-span-2 mt-2 mb-1">
            <span className="font-semibold text-gray-700 dark:text-gray-200 text-base border-l-4 pl-2 border-blue-400">
              Ejecutivos y Subagente
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Ejecutivo 1 - RRGG
            </label>
            <select
              name="Ejecutivo1Id"
              value={form.Ejecutivo1Id}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione ejecutivo 1</option>
              {ejecutivos.map((ej) => (
                <option key={ej.id} value={ej.id}>
                  {ej.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Ejecutivo 2 - RRHH
            </label>
            <select
              name="Ejecutivo2Id"
              value={form.Ejecutivo2Id}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione ejecutivo 2</option>
              {ejecutivos.map((ej) => (
                <option key={ej.id} value={ej.id}>
                  {ej.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Subagente</label>
            <select
              name="SubAgenteId"
              value={form.SubAgenteId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione subagente</option>
              {ejecutivos.map((ej) => (
                <option key={ej.id} value={ej.id}>
                  {ej.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Check Activo */}
          <div className="flex items-center col-span-1 md:col-span-2 mt-2">
            <input
              id="Activo"
              name="Activo"
              type="checkbox"
              checked={!!form.Activo}
              onChange={handleChange}
              className="form-checkbox h-5 w-5 text-blue-600"
            />
            <label
              htmlFor="Activo"
              className="ml-2 text-sm text-gray-700 dark:text-gray-200 font-medium select-none"
            >
              Cliente Activo
            </label>
          </div>
        </form>
        {/* FOOTER */}
        <div className="flex justify-end gap-2 border-t bg-white dark:bg-gray-900 px-8 py-5 sticky bottom-0 z-10 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="cliente-edit-form"
            disabled={loading}
            className="px-5 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 shadow-sm transition"
          >
            {loading ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
        {/* Mensaje de error */}
        {error && (
          <div className="px-8 py-2 text-red-600 text-sm border-t bg-red-50 dark:bg-red-900/10">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
