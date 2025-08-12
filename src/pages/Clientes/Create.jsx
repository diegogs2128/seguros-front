import React, { useState, useEffect, useRef } from "react";
import ApiService from "../../services/api";
import { XMarkIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

export default function CreateCliente({ open, onClose, onSaved }) {
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [provincias, setProvincias] = useState([]);
  const [distritos, setDistritos] = useState([]);
  const [ejecutivos, setEjecutivos] = useState([]);
  const [form, setForm] = useState({
    tipoDocumentoId: "",
    numeroDocumento: "",
    razonSocial: "",
    tipoPersona: "",
    direccion: "",
    departamentoId: "",
    provinciaId: "",
    distritoId: "",
    telefono: "",
    email: "",
    contacto1: "",
    emailContacto1: "",
    telefonoContacto1: "",
    contacto2: "",
    emailContacto2: "",
    telefonoContacto2: "",
    ejecutivo1Id: "",
    ejecutivo2Id: "",
    subAgenteId: "",
    usuarioCreacionId: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef();
  const [docLoading, setDocLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    cargarTiposDocumento();
    cargarDepartamentos();
    cargarEjecutivos();
    setForm((f) => ({
      ...f,
      tipoDocumentoId: "",
      departamentoId: "",
      provinciaId: "",
      distritoId: "",
      ejecutivo1Id: "",
      ejecutivo2Id: "",
      subAgenteId: "",
    }));
    if (modalRef.current) {
      setTimeout(() => modalRef.current.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    if (form.departamentoId) cargarProvincias(form.departamentoId);
    else {
      setProvincias([]);
      setDistritos([]);
    }
    setForm((f) => ({ ...f, provinciaId: "", distritoId: "" }));
  }, [form.departamentoId]);
  useEffect(() => {
    if (form.provinciaId) cargarDistritos(form.provinciaId);
    else setDistritos([]);
    setForm((f) => ({ ...f, distritoId: "" }));
  }, [form.provinciaId]);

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
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      ...(name === "departamentoId" ? { provinciaId: "", distritoId: "" } : {}),
      ...(name === "provinciaId" ? { distritoId: "" } : {}),
    }));
  };

  const handleDocumentoBlur = async () => {
    const tipo = tiposDocumento
      .find((td) => td.id === Number(form.tipoDocumentoId))
      ?.nombre?.toUpperCase();
    if (!tipo || !form.numeroDocumento) return;
    setDocLoading(true);
    try {
      if (tipo === "DNI") {
        const { data } = await ApiService.get("/Cliente/ConsultarDocumento", {
          tipoDocumento: 1,
          numeroDocumento: form.numeroDocumento,
        });
        if (data) {
          debugger;
          const nombre =
            data.full_name ||
            [data.first_name, data.first_last_name, data.second_last_name]
              .filter(Boolean)
              .join(" ");
          setForm((f) => ({
            ...f,
            direccion: " ",
            razonSocial: nombre || f.razonSocial,
            tipoPersona: "N",
          }));
        }
      } else if (tipo === "RUC") {
        const { data } = await ApiService.get("/Cliente/ConsultarDocumento", {
          tipoDocumento: 6,
          numeroDocumento: form.numeroDocumento,
        });
        if (data) {
          debugger;
          const nombre = data.razon_social;
          // Buscar y asignar ubicación según los nombres recibidos en el servicio
          let departamentoId = "";
          let provinciaId = "";
          let distritoId = "";
          try {
            const dep = departamentos.find(
              (d) => d.nombre.toUpperCase() === data.departamento?.toUpperCase()
            );
            if (dep) {
              departamentoId = String(dep.departamentoId);
              const { data: provData } = await ApiService.get(
                `/Provincia/Obtener?departamentoId=${dep.departamentoId}`
              );
              setProvincias(provData);
              const prov = provData.find(
                (p) => p.nombre.toUpperCase() === data.provincia?.toUpperCase()
              );
              if (prov) {
                provinciaId = String(prov.provinciaId);
                const { data: distData } = await ApiService.get(
                  `/Distrito/Obtener?provinciaId=${prov.provinciaId}`
                );
                setDistritos(distData);
                const dist = distData.find(
                  (d) => d.nombre.toUpperCase() === data.distrito?.toUpperCase()
                );
                if (dist) distritoId = String(dist.distritoId);
              }
            }
          } catch (e) {
            // en caso de error al cargar ubicación, continuar sin interrumpir
          }
          setForm((f) => ({
            ...f,
            razonSocial: nombre || f.razonSocial,
            direccion: data.direccion || f.direccion,
            tipoPersona: "J",
            departamentoId,
            provinciaId,
            distritoId,
          }));
        }
      }
    } catch (err) {
      // Error en búsqueda, no se actualiza el formulario
    }
    setDocLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.tipoDocumentoId || !form.numeroDocumento || !form.razonSocial) {
      setError("Complete todos los campos obligatorios.");
      return;
    }
    setLoading(true);
    try {
      const data = {
        TipoDocumentoId: Number(form.tipoDocumentoId) || null,
        NumeroDocumento: form.numeroDocumento || "",
        RazonSocial: form.razonSocial || "",
        TipoPersona: form.tipoPersona || "",
        Direccion: form.direccion || "",
        DepartamentoId: Number(form.departamentoId) || null,
        ProvinciaId: Number(form.provinciaId) || null,
        DistritoId: Number(form.distritoId) || null,
        Telefono: form.telefono || "",
        Email: form.email || "",
        Contacto1: form.contacto1 || "",
        EmailContacto1: form.emailContacto1 || "",
        TelefonoContacto1: form.telefonoContacto1 || "",
        Contacto2: form.contacto2 || "",
        EmailContacto2: form.emailContacto2 || "",
        TelefonoContacto2: form.telefonoContacto2 || "",
        Ejecutivo1Id: Number(form.ejecutivo1Id) || null,
        Ejecutivo2Id: form.ejecutivo2Id ? Number(form.ejecutivo2Id) : null,
        SubAgenteId: form.subAgenteId ? Number(form.subAgenteId) : null,
      };

      await ApiService.post("/Cliente/Crear", data);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar");
    }
    setLoading(false);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div
        ref={modalRef}
        tabIndex={-1}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[97vh] outline-none border border-blue-100"
        style={{ minHeight: 0 }}>
        {/* HEADER */}
        <div className="flex justify-between items-center border-b px-8 py-5 sticky top-0 bg-white dark:bg-gray-900 z-10 rounded-t-2xl">
          <h2 className="text-2xl font-semibold text-blue-700 dark:text-blue-200 tracking-tight">
            Nuevo Cliente
          </h2>
          <button
            onClick={onClose}
            className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full transition"
            aria-label="Cerrar">
            <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        {/* FORMULARIO */}
        <form
          id="cliente-form"
          onSubmit={handleSubmit}
          className="overflow-y-auto px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4"
          style={{ flex: 1, minHeight: 0 }}>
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
              name="tipoDocumentoId"
              value={form.tipoDocumentoId}
              onChange={handleChange}
              className="form-select w-full"
              required>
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
            <div className="relative">
              <input
                type="text"
                name="numeroDocumento"
                value={form.numeroDocumento}
                onChange={handleChange}
                onBlur={handleDocumentoBlur}
                className="form-input w-full pr-10"
                required
                placeholder="Ingrese número de documento"
              />
              {docLoading && (
                <ArrowPathIcon className="w-5 h-5 absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" />
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Razón Social *
            </label>
            <input
              type="text"
              name="razonSocial"
              value={form.razonSocial}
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
              name="tipoPersona"
              value={form.tipoPersona}
              onChange={handleChange}
              className="form-select w-full"
              required>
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
              name="direccion"
              value={form.direccion}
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
              name="departamentoId"
              value={form.departamentoId}
              onChange={handleChange}
              className="form-select w-full">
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
              name="provinciaId"
              value={form.provinciaId}
              onChange={handleChange}
              className="form-select w-full"
              disabled={!form.departamentoId}>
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
              name="distritoId"
              value={form.distritoId}
              onChange={handleChange}
              className="form-select w-full"
              disabled={!form.provinciaId}>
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
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Teléfono fijo o móvil"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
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
              name="contacto1"
              value={form.contacto1}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Nombre completo"
            />
            <input
              type="email"
              name="emailContacto1"
              value={form.emailContacto1}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Email contacto 1"
            />
            <input
              type="text"
              name="telefonoContacto1"
              value={form.telefonoContacto1}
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
              name="contacto2"
              value={form.contacto2}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Nombre completo"
            />
            <input
              type="email"
              name="emailContacto2"
              value={form.emailContacto2}
              onChange={handleChange}
              className="form-input w-full mt-1"
              placeholder="Email contacto 2"
            />
            <input
              type="text"
              name="telefonoContacto2"
              value={form.telefonoContacto2}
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
              name="ejecutivo1Id"
              value={form.ejecutivo1Id}
              onChange={handleChange}
              className="form-select w-full">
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
              name="ejecutivo2Id"
              value={form.ejecutivo2Id}
              onChange={handleChange}
              className="form-select w-full">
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
              name="subAgenteId"
              value={form.subAgenteId}
              onChange={handleChange}
              className="form-select w-full">
              <option value="">Seleccione subagente</option>
              {ejecutivos.map((ej) => (
                <option key={ej.id} value={ej.id}>
                  {ej.nombre}
                </option>
              ))}
            </select>
          </div>
        </form>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 border-t bg-white dark:bg-gray-900 px-8 py-5 sticky bottom-0 z-10 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium transition">
            Cancelar
          </button>
          <button
            type="submit"
            form="cliente-form"
            disabled={loading}
            className="px-5 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 shadow-sm transition">
            {loading ? "Guardando..." : "Guardar"}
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
