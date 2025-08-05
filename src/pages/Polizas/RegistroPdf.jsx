import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import Swal from "sweetalert2";

export default function RegistroPdf() {
  const [ejecutivos, setEjecutivos] = useState([]);
  const [companias, setCompanias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [garantias, setGarantias] = useState([]);
  const [estados, setEstados] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [monedas, setMonedas] = useState([]);
  const [formasPago, setFormasPago] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [polizaData, setPolizaData] = useState(null);
  const [form, setForm] = useState({
    ejecutivoId: "",
    companiaId: "",
    productoId: "",
    polizaEstadoId: "",
    ciudadId: "",
    archivo: null,
  });

  useEffect(() => {
    const loadCombos = async () => {
      try {
        const [
          resEjecutivos,
          resProductos,
          resEstados,
          resCiudades,
          resGarantias,
          resMonedas,
          resFormaPago,
        ] = await Promise.all([
          ApiService.get("/Trabajador/ObtenerComerciales"),
          ApiService.get("/Producto/ObtenerProductosCompaniaRamos"),
          ApiService.get("/PolizaEstado/Obtener"),
          ApiService.get("/Departamento/Obtener"),
          ApiService.get("/Garantia/Obtener"),
          ApiService.get("/Moneda/Obtener"),
          ApiService.get("/FormaPago/Obtener"),
        ]);
        setEjecutivos(resEjecutivos.data || []);
        setEstados(resEstados.data || []);
        setCiudades(resCiudades.data || []);
        setDataList(resProductos.data || []);
        setGarantias(resGarantias.data || []);
        setMonedas(resMonedas.data || []);
        setFormasPago(resFormaPago.data || []);
        const uniqueComp = Array.from(
          new Map(
            (resProductos.data || []).map((d) => [
              d.idCompania,
              d.companiaNombre,
            ])
          ).entries()
        ).map(([idCompania, companiaNombre]) => ({
          idCompania,
          companiaNombre,
        }));
        setCompanias(uniqueComp);
      } catch {
        setEjecutivos([]);
        setEstados([]);
        setCiudades([]);
        setDataList([]);
        setCompanias([]);
        setMonedas([]);
        setFormasPago([]);
      }
    };
    loadCombos();
  }, []);

  useEffect(() => {
    if (form.companiaId) {
      const filtered = dataList.filter(
        (d) => d.idCompania === +form.companiaId
      );
      const prods = Array.from(
        new Map(filtered.map((p) => [p.idProducto, p.nombreProducto])).entries()
      ).map(([idProducto, nombreProducto]) => ({ idProducto, nombreProducto }));
      setProductos(prods);
    } else {
      setProductos([]);
    }
    setForm((f) => ({ ...f, productoId: "" }));
  }, [form.companiaId, dataList]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleFile = (e) => {
    setForm((f) => ({ ...f, archivo: e.target.files[0] }));
  };

  const parseValue = (type, value) => {
    if (value === "") return null;
    if (type === "number") return Number(value);
    if (type === "date") return `${value}T00:00:00`;
    return value;
  };

  const handleDataChange = (e) => {
    const { name, value, type } = e.target;
    const parsed = parseValue(type, value);
    setPolizaData((d) => ({ ...d, [name]: parsed }));
  };

  const handleNestedChange = (section, e) => {
    const { name, value, type } = e.target;
    const parsed = parseValue(type, value);

    setPolizaData((d) => ({
      ...d,
      [section]: { ...d[section], [name]: parsed },
    }));
  };

  const handleArrayChange = (section, index, e) => {
    const { name, value, type } = e.target;
    const parsed = parseValue(type, value);
    setPolizaData((d) => {
      const arr = d[section].map((item, i) =>
        i === index ? { ...item, [name]: parsed } : item
      );
      return { ...d, [section]: arr };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.archivo) {
      Swal.fire("Error", "Debe seleccionar un archivo PDF", "error");
      return;
    }
    setLoading(true);
    try {
      const data = new FormData();
      data.append("IdEjecutivo", form.ejecutivoId);
      data.append("IdCompania", form.companiaId);
      data.append("IdProducto", form.productoId);
      data.append("IdPolizaEstado", form.polizaEstadoId);
      data.append("IdCiudad", form.ciudadId);
      data.append("Archivo", form.archivo);
      const res = await ApiService.post("/PolizaAnalisis/Procesar", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPolizaData(res.data ?? null);
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "No se pudo procesar el archivo",
        "error"
      );
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    try {
      setLoading(true);
      await ApiService.post("/Poliza/Crear", polizaData);
      Swal.fire("Éxito", "Póliza registrada correctamente", "success");
      setPolizaData(null);
      setForm({
        ejecutivoId: "",
        companiaId: "",
        productoId: "",
        polizaEstadoId: "",
        ciudadId: "",
        archivo: null,
      });
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "No se pudo registrar la póliza",
        "error"
      );
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3x12 mx-auto bg-white rounded-2xl p-8 shadow">
      <h1 className="text-2xl font-bold mb-6">Registro de Póliza desde PDF</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ejecutivo</label>
            <select
              name="ejecutivoId"
              value={form.ejecutivoId}
              onChange={handleChange}
              className="form-select w-full">
              <option value="">Seleccione...</option>
              {ejecutivos.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombreCompleto || e.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Compañía</label>
            <select
              name="companiaId"
              value={form.companiaId}
              onChange={handleChange}
              className="form-select w-full">
              <option value="">Seleccione...</option>
              {companias.map((c) => (
                <option key={c.idCompania} value={c.idCompania}>
                  {c.companiaNombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Producto</label>
            <select
              name="productoId"
              value={form.productoId}
              onChange={handleChange}
              className="form-select w-full"
              disabled={!productos.length}>
              <option value="">Seleccione...</option>
              {productos.map((p) => (
                <option key={p.idProducto} value={p.idProducto}>
                  {p.nombreProducto}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Estado Póliza
            </label>
            <select
              name="polizaEstadoId"
              value={form.polizaEstadoId}
              onChange={handleChange}
              className="form-select w-full">
              <option value="">Seleccione...</option>
              {estados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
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
              className="form-select w-full">
              <option value="">Seleccione...</option>
              {ciudades.map((c) => (
                <option key={c.departamentoId} value={c.departamentoId}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Archivo PDF
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFile}
              className="form-input w-full"
            />
          </div>
        </div>
        <div className="text-right">
          <button
            type="submit"
            className="btn bg-blue-600 hover:bg-blue-700 text-white"
            disabled={loading}>
            {loading ? "Enviando..." : "Enviar"}
          </button>
        </div>
      </form>
      {polizaData && (
        <div className="mt-8 space-y-6">
          <h2 className="text-xl font-semibold">Datos detectados</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Número</label>
              <input
                name="numero"
                value={polizaData.numero || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Certificado
              </label>
              <input
                name="certificado"
                value={polizaData.certificado || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Compañía</label>
              <select
                name="idCompania"
                value={polizaData.idCompania || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {companias.map((c) => (
                  <option key={c.idCompania} value={c.idCompania}>
                    {c.companiaNombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Moneda</label>
              <select
                name="idMoneda"
                value={polizaData.idMoneda || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {monedas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cliente</label>
              <input
                type="number"
                name="idCliente"
                value={polizaData.idCliente ?? ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo Vigencia
              </label>
              <input
                type="number"
                name="idTipoVigencia"
                value={polizaData.idTipoVigencia ?? ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha Emisión
              </label>
              <input
                type="date"
                name="fechaEmision"
                value={polizaData.fechaEmision?.split("T")[0] || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Inicio Vigencia
              </label>
              <input
                type="date"
                name="fechaInicioVigencia"
                value={polizaData.fechaInicioVigencia?.split("T")[0] || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fin Vigencia
              </label>
              <input
                type="date"
                name="fechaFinVigencia"
                value={polizaData.fechaFinVigencia?.split("T")[0] || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha Solicitud
              </label>
              <input
                type="date"
                name="fechaSolicitud"
                value={polizaData.fechaSolicitud?.split("T")[0] || ""}
                onChange={handleDataChange}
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
                value={polizaData.fechaAceptacion?.split("T")[0] || ""}
                onChange={handleDataChange}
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
                value={polizaData.fechaEntrega?.split("T")[0] || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Ramo</label>
              <input
                type="number"
                name="idRamo"
                value={polizaData.idRamo ?? ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Producto</label>
              <select
                name="idProducto"
                value={polizaData.idProducto || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {productos.map((p) => (
                  <option key={p.idProducto} value={p.idProducto}>
                    {p.nombreProducto}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Ejecutivo
              </label>
              <select
                name="idEjecutivo"
                value={polizaData.idEjecutivo || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {ejecutivos.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombreCompleto || e.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Descripción
              </label>
              <input
                name="descripcion"
                value={polizaData.descripcion || ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Garantía</label>
              <input
                type="number"
                name="idGarantia"
                value={polizaData.idGarantia ?? ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
              <select
                name="idGarantia"
                value={polizaData.idGarantia || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {garantias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Ciudad</label>
              <select
                name="idCiudad"
                value={polizaData.idCiudad || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {ciudades.map((c) => (
                  <option key={c.departamentoId} value={c.departamentoId}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Póliza Vinculada
              </label>
              <input
                type="number"
                name="idPolizaVinculada"
                value={polizaData.idPolizaVinculada ?? ""}
                onChange={handleDataChange}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Estado Póliza
              </label>
              <select
                name="idPolizaEstado"
                value={polizaData.idPolizaEstado || ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {estados.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {polizaData.polizaColaborador && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">
                Poliza Colaborador
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Trabajador
                  </label>
                  <select
                    name="idTrabajador"
                    value={polizaData.polizaColaborador.idTrabajador || ""}
                    onChange={(e) => handleNestedChange("polizaColaborador", e)}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {ejecutivos.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nombreCompleto || e.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Porcentaje Comision
                  </label>
                  <input
                    type="number"
                    name="porcentajeComision"
                    value={
                      polizaData.polizaColaborador.porcentajeComision ?? ""
                    }
                    onChange={(e) => handleNestedChange("polizaColaborador", e)}
                    className="form-input w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {polizaData.polizaComision && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">Poliza Comision</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Compañía
                  </label>
                  <select
                    name="idCompania"
                    value={polizaData.polizaComision.idCompania || ""}
                    onChange={(e) => handleNestedChange("polizaComision", e)}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {companias.map((c) => (
                      <option key={c.idCompania} value={c.idCompania}>
                        {c.companiaNombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Producto
                  </label>
                  <select
                    name="idProducto"
                    value={polizaData.polizaComision.idProducto || ""}
                    onChange={(e) => handleNestedChange("polizaComision", e)}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {productos.map((p) => (
                      <option key={p.idProducto} value={p.idProducto}>
                        {p.nombreProducto}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Porcentaje Comision
                  </label>
                  <input
                    type="number"
                    name="porcentajeComision"
                    value={polizaData.polizaComision.porcentajeComision ?? ""}
                    onChange={(e) => handleNestedChange("polizaComision", e)}
                    className="form-input w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {polizaData.polizaPrima && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">Poliza Prima</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Aviso Cobranza
                  </label>
                  <input
                    name="avisoCobranza"
                    value={polizaData.polizaPrima.avisoCobranza || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tipo</label>
                  <select
                    name="idTipo"
                    value={polizaData.polizaPrima.idTipo}
                    onChange={handleChange}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {estados.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Moneda
                  </label>
                  <select
                    name="idMoneda"
                    value={polizaData.polizaPrima.idMoneda || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {monedas.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Número Documento
                  </label>
                  <input
                    name="numeroDocumento"
                    value={polizaData.polizaPrima.numeroDocumento || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Número Cuotas
                  </label>
                  <input
                    type="number"
                    name="numeroCuotas"
                    value={polizaData.polizaPrima.numeroCuotas ?? ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Prima Neta
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="primaNeta"
                    value={polizaData.polizaPrima.primaNeta ?? ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Prima Comercial
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="primaComercial"
                    value={polizaData.polizaPrima.primaComercial ?? ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Prima Total
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="primaTotal"
                    value={polizaData.polizaPrima.primaTotal ?? ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Inicio Vigencia
                  </label>
                  <input
                    type="date"
                    name="inicioVigencia"
                    value={
                      polizaData.polizaPrima.inicioVigencia?.split("T")[0] || ""
                    }
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Fin Vigencia
                  </label>
                  <input
                    type="date"
                    name="finVigencia"
                    value={
                      polizaData.polizaPrima.finVigencia?.split("T")[0] || ""
                    }
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Fecha Emisión
                  </label>
                  <input
                    type="date"
                    name="fechaEmision"
                    value={
                      polizaData.polizaPrima.fechaEmision?.split("T")[0] || ""
                    }
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Suma Asegurada
                  </label>
                  <input
                    type="number"
                    name="sumaAsegurada"
                    value={polizaData.polizaPrima.sumaAsegurada ?? ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Forma de Pago
                  </label>
                  <select
                    name="idFormaPago"
                    value={polizaData.polizaPrima.idFormaPago || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-select w-full">
                    <option value="">Seleccione...</option>
                    {formasPago.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Número Convenio
                  </label>
                  <input
                    name="numeroConvenio"
                    value={polizaData.polizaPrima.numeroConvenio || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Motivo
                  </label>
                  <input
                    name="motivo"
                    value={polizaData.polizaPrima.motivo || ""}
                    onChange={(e) => handleNestedChange("polizaPrima", e)}
                    className="form-input w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {polizaData.polizaPrimaCuotas?.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">
                Poliza Prima Cuotas
              </h3>

              <div className="overflow-x-auto">
                <table className="min-w-full text-xs border">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1">Número Cupon</th>
                      <th className="border px-2 py-1">Fecha Emisión</th>
                      <th className="border px-2 py-1">Fecha Vencimiento</th>
                      <th className="border px-2 py-1">Orden</th>
                      <th className="border px-2 py-1">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {polizaData.polizaPrimaCuotas.map((row, i) => (
                      <tr key={i}>
                        <td className="border px-2 py-1">
                          <input
                            name="numeroCupon"
                            value={row.numeroCupon ?? ""}
                            onChange={(e) =>
                              handleArrayChange("polizaPrimaCuotas", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="date"
                            name="fechaEmision"
                            value={row.fechaEmision?.split("T")[0] || ""}
                            onChange={(e) =>
                              handleArrayChange("polizaPrimaCuotas", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="date"
                            name="fechaVencimiento"
                            value={row.fechaVencimiento?.split("T")[0] || ""}
                            onChange={(e) =>
                              handleArrayChange("polizaPrimaCuotas", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="number"
                            name="orden"
                            value={row.orden ?? ""}
                            onChange={(e) =>
                              handleArrayChange("polizaPrimaCuotas", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="number"
                            step="0.01"
                            name="importe"
                            value={row.importe ?? ""}
                            onChange={(e) =>
                              handleArrayChange("polizaPrimaCuotas", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {polizaData.listaUnidades?.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">Unidades</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs border">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1">Clase</th>
                      <th className="border px-2 py-1">Tipo</th>
                      <th className="border px-2 py-1">Marca</th>
                      <th className="border px-2 py-1">Modelo</th>
                      <th className="border px-2 py-1">Año Fab.</th>
                      <th className="border px-2 py-1">Años Ant.</th>
                      <th className="border px-2 py-1">Uso</th>
                      <th className="border px-2 py-1">Rodaje</th>
                      <th className="border px-2 py-1">Motor</th>
                      <th className="border px-2 py-1">Serie</th>
                      <th className="border px-2 py-1">Ocupantes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {polizaData.listaUnidades.map((row, i) => (
                      <tr key={i}>
                        <td className="border px-2 py-1">
                          <input
                            name="claseVehiculo"
                            value={row.claseVehiculo || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="tipoVehiculo"
                            value={row.tipoVehiculo || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="marcaVehiculo"
                            value={row.marcaVehiculo || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="modeloVehiculo"
                            value={row.modeloVehiculo || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="number"
                            name="aniosFabricacion"
                            value={row.aniosFabricacion ?? ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="number"
                            name="aniosAntiguedad"
                            value={row.aniosAntiguedad ?? ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="usoVehiculo"
                            value={row.usoVehiculo || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="numeroRodaje"
                            value={row.numeroRodaje || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="numeroMotor"
                            value={row.numeroMotor || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            name="numeroSerie"
                            value={row.numeroSerie || ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                        <td className="border px-2 py-1">
                          <input
                            type="number"
                            name="nroOcupantes"
                            value={row.nroOcupantes ?? ""}
                            onChange={(e) =>
                              handleArrayChange("listaUnidades", i, e)
                            }
                            className="form-input w-full"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="text-right">
            <button
              type="button"
              onClick={handleRegister}
              className="btn bg-green-600 hover:bg-green-700 text-white"
              disabled={loading}>
              {loading ? "Registrando..." : "Registrar póliza"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
