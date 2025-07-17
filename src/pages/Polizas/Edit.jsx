import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function EditPolizaModal({ open, onClose, onSaved, poliza }) {
  const [form, setForm] = useState({
    numero: "",
    certificado: "",
    companiaId: "",
    monedaId: "",
    tipoVigenciaId: "",
    fechaEmision: "",
    fechaInicioVigencia: "",
    fechaFinVigencia: "",
    fechaSolicitud: "",
    fechaAceptacion: "",
    fechaEntrega: "",
    ramoId: "",
    productoId: "",
    ejecutivoId: "",
    descripcion: "",
    garantiaId: "",
    ciudadId: "",
    polizaEstado: "",
    activo: 1,
    usuarioActualizacionId: 1, // Aquí va el ID del usuario logueado
  });

  const [companias, setCompanias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ramos, setRamos] = useState([]);
  const [ejecutivos, setEjecutivos] = useState([]);
  const [monedas, setMonedas] = useState([]);
  const [garantias, setGarantias] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [tipoVigencias, setTipoVigencias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isFirstLoad = React.useRef(true);

  useEffect(() => {
    if (!open) return;
    cargarCombos();
  }, [open]);

  useEffect(() => {
    if (open && poliza) {
      debugger;
      setForm({
        numero: poliza.numero || "",
        certificado: poliza.certificado || "",
        companiaId: poliza.idCompania ?? "",
        monedaId: poliza.idMoneda ?? "",
        tipoVigenciaId: poliza.idTipoVigencia ?? "",
        fechaEmision: poliza.fechaEmision?.substring(0, 10) || "",
        fechaInicioVigencia: poliza.fechaInicioVigencia?.substring(0, 10) || "",
        fechaFinVigencia: poliza.fechaFinVigencia?.substring(0, 10) || "",
        fechaSolicitud: poliza.fechaSolicitud?.substring(0, 10) || "",
        fechaAceptacion: poliza.fechaAceptacion?.substring(0, 10) || "",
        fechaEntrega: poliza.fechaEntrega?.substring(0, 10) || "",
        ramoId: poliza.idRamo ?? "",
        productoId: poliza.idProducto ?? "",
        ejecutivoId: poliza.idEjecutivo ?? "",
        descripcion: poliza.descripcion || "",
        garantiaId: poliza.idGarantia ?? "",
        ciudadId: poliza.idCiudad ?? "",
        polizaEstado: poliza.idPolizaEstado || "",
        activo: poliza.activo ? 1 : 0,
      });
      isFirstLoad.current = true;
    }
  }, [open, poliza]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
    }));
  };

  async function cargarCombos() {
    const ejecutivoRes = await ApiService.get(`/Trabajador/ObtenerComerciales`);
    const ciudadRes = await ApiService.get(`/Departamento/Obtener`);
    const monedaRes = await ApiService.get(`/Moneda/Obtener`);
    const tipoVigenciaRes = await ApiService.get(`/TipoVigencia/Obtener`);
    const garantiaRes = await ApiService.get(`/Garantia/Obtener`);
    const companiaRes = await ApiService.get(
      "/Producto/ObtenerProductosCompaniaRamos"
    );
    debugger;
    setDataList(companiaRes.data);
    const uniqueComps = Array.from(
      new Map(
        companiaRes.data.map((d) => [d.idCompania, d.companiaNombre])
      ).entries()
    ).map(([idCompania, companiaNombre]) => ({
      idCompania,
      companiaNombre,
    }));
    setCompanias(uniqueComps);
    setEjecutivos(ejecutivoRes.data);
    setMonedas(monedaRes.data);
    setGarantias(garantiaRes.data);
    setCiudades(ciudadRes.data);
    setTipoVigencias(tipoVigenciaRes.data);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    debugger;
    try {
      const data = {
        IdPoliza: poliza.id,
        Numero: form.numero,
        Certificado: form.certificado || "",
        IdCompania: Number(form.companiaId),
        IdMoneda: Number(form.monedaId),
        IdTipoVigencia: Number(form.tipoVigenciaId),
        FechaEmision: form.fechaEmision || null,
        FechaInicioVigencia: form.fechaInicioVigencia || null,
        FechaFinVigencia: form.fechaFinVigencia || null,
        FechaSolicitud: form.fechaSolicitud || null,
        FechaAceptacion: form.fechaAceptacion || null,
        FechaEntrega: form.fechaEntrega || null,
        IdRamo: Number(form.ramoId),
        IdProducto: Number(form.productoId),
        IdEjecutivo: form.ejecutivoId ? Number(form.ejecutivoId) : null,
        Descripcion: form.descripcion || "",
        IdGarantia: form.garantiaId ? Number(form.garantiaId) : null,
        IdCiudad: form.ciudadId ? Number(form.ciudadId) : null,
        IdPolizaEstado: form.polizaEstado ? Number(form.polizaEstado) : null,
        Activo: !!form.activo,
      };
      await ApiService.put("/Poliza/Editar", data);

      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!form.companiaId) {
      setRamos([]);
      setForm((f) => ({ ...f, ramoId: "", productoId: "" }));
      setProductos([]);
      return;
    }
    const filteredRamos = dataList
      .filter((d) => d.idCompania === +form.companiaId)
      .map((d) => ({ idRamo: d.idRamo, ramoNombre: d.ramoNombre }));
    const uniqueRamos = Array.from(
      new Map(filteredRamos.map((r) => [r.idRamo, r.ramoNombre])).entries()
    ).map(([idRamo, ramoNombre]) => ({ idRamo, ramoNombre }));
    setRamos(uniqueRamos);
    if (!isFirstLoad.current) {
      if (!uniqueRamos.find((r) => r.idRamo === +form.ramoId)) {
        setForm((f) => ({ ...f, ramoId: "", productoId: "" }));
      }
    }
  }, [form.companiaId, dataList]);

  useEffect(() => {
    if (!form.companiaId || !form.ramoId) {
      setProductos([]);
      setForm((f) => ({ ...f, productoId: "" }));
      return;
    }
    const filteredProds = dataList
      .filter(
        (d) => d.idCompania === +form.companiaId && d.idRamo === +form.ramoId
      )
      .map((d) => ({
        idProducto: d.idProducto,
        nombreProducto: d.nombreProducto,
      }));
    const uniqueProds = Array.from(
      new Map(
        filteredProds.map((p) => [p.idProducto, p.nombreProducto])
      ).entries()
    ).map(([idProducto, nombreProducto]) => ({ idProducto, nombreProducto }));
    setProductos(uniqueProds);
    if (!isFirstLoad.current) {
      if (!uniqueProds.find((p) => p.idProducto === +form.productoId)) {
        setForm((f) => ({ ...f, productoId: "" }));
      }
    }
    isFirstLoad.current = false;
  }, [form.ramoId, form.companiaId, dataList]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl relative p-6">
        <button className="absolute top-3 right-3" onClick={onClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar Póliza</h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto"
        >
          <div>
            <label className="block text-sm font-medium mb-1">Número</label>
            <input
              type="text"
              name="numero"
              value={form.numero}
              onChange={handleChange}
              className="form-input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Certificado
            </label>
            <input
              type="text"
              name="certificado"
              value={form.certificado}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          {/* Combo Compañía */}
          <div>
            <label className="block text-sm font-medium mb-1">Compañía</label>
            <select
              name="companiaId"
              value={form.companiaId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {companias.map((c) => (
                <option key={c.idCompania} value={c.idCompania}>
                  {c.companiaNombre}
                </option>
              ))}
            </select>
          </div>
          {/* Combo Ramo */}
          <div>
            <label className="block text-sm font-medium mb-1">Ramo</label>
            <select
              name="ramoId"
              value={form.ramoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {ramos.map((r) => (
                <option key={r.idRamo} value={r.idRamo}>
                  {r.ramoNombre}
                </option>
              ))}
            </select>
          </div>
          {/* Combo Producto */}
          <div>
            <label className="block text-sm font-medium mb-1">Producto</label>
            <select
              name="productoId"
              value={form.productoId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {productos.map((p) => (
                <option key={p.idProducto} value={p.idProducto}>
                  {p.nombreProducto}
                </option>
              ))}
            </select>
          </div>
          {/* Combo Ejecutivo */}
          <div>
            <label className="block text-sm font-medium mb-1">Ejecutivo</label>
            <select
              name="ejecutivoId"
              value={form.ejecutivoId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione...</option>
              {ejecutivos.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Combo Moneda */}
          <div>
            <label className="block text-sm font-medium mb-1">Moneda</label>
            <select
              name="monedaId"
              value={form.monedaId}
              onChange={handleChange}
              className="form-select w-full"
              required
            >
              <option value="">Seleccione...</option>
              {monedas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Combo Tipo Vigencia */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Tipo Vigencia
            </label>
            <select
              name="tipoVigenciaId"
              value={form.tipoVigenciaId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione...</option>
              {tipoVigencias.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Fechas */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Emisión
            </label>
            <input
              type="date"
              name="fechaEmision"
              value={form.fechaEmision}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Inicio Vigencia
            </label>
            <input
              type="date"
              name="fechaInicioVigencia"
              value={form.fechaInicioVigencia}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Fin Vigencia
            </label>
            <input
              type="date"
              name="fechaFinVigencia"
              value={form.fechaFinVigencia}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          {/* Fechas opcionales */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Solicitud
            </label>
            <input
              type="date"
              name="fechaSolicitud"
              value={form.fechaSolicitud}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Aceptación
            </label>
            <input
              type="date"
              name="fechaAceptacion"
              value={form.fechaAceptacion}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha Entrega
            </label>
            <input
              type="date"
              name="fechaEntrega"
              value={form.fechaEntrega}
              onChange={handleChange}
              className="form-input w-full"
            />
          </div>
          {/* Descripción */}
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="form-input w-full"
              rows={2}
            />
          </div>
          {/* Otros combos */}
          <div>
            <label className="block text-sm font-medium mb-1">Garantía</label>
            <select
              name="garantiaId"
              value={form.garantiaId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione...</option>
              {garantias.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ciudad</label>
            <select
              name="ciudadId"
              value={form.ciudadId}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value="">Seleccione...</option>
              {ciudades.map((c) => (
                <option key={c.departamentoId} value={c.departamentoId}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Estado */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Estado Póliza
            </label>
            <input
              type="text"
              name="polizaEstado"
              value={form.polizaEstado}
              onChange={handleChange}
              className="form-input w-full"
              placeholder="Ej: Vigente"
            />
          </div>
          {/* Activo */}
          <div>
            <label className="block text-sm font-medium mb-1">Activo</label>
            <select
              name="activo"
              value={form.activo}
              onChange={handleChange}
              className="form-select w-full"
            >
              <option value={1}>Activo</option>
              <option value={0}>Inactivo</option>
            </select>
          </div>
        </form>
        <div className="flex justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="edit-poliza-form"
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>
        </div>
        {error && <div className="mt-3 text-red-600 text-sm">{error}</div>}
      </div>
    </div>
  );
}
