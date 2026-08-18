import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import Swal from "sweetalert2";
import { tomarArchivoCompartido } from "../../services/archivoCompartido";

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
  const [tiposVigencia, setTiposVigencia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [polizaData, setPolizaData] = useState(null);
  // Qué no pudo resolver el análisis: RUC no registrado, moneda desconocida, fecha
  // ilegible. Antes esos campos quedaban vacíos sin explicación.
  const [advertencias, setAdvertencias] = useState([]);
  const [errorCombos, setErrorCombos] = useState("");
  const [cliente, setCliente] = useState(null);
  const [form, setForm] = useState({
    ejecutivoId: "",
    companiaId: "",
    productoId: "",
    polizaEstadoId: "",
    ciudadId: "",
    archivo: null,
  });
  // Nombre del PDF que llegó desde la bandeja de correos. El input file no se puede
  // rellenar por código, así que esto le confirma al usuario qué archivo está cargado.
  const [archivoDeCorreo, setArchivoDeCorreo] = useState("");

  useEffect(() => {
    const compartido = tomarArchivoCompartido("registro-poliza");
    if (compartido) {
      setForm((f) => ({ ...f, archivo: compartido.file }));
      setArchivoDeCorreo(compartido.file.name);
    }
  }, []);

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
          resTipoVigencia,
        ] = await Promise.all([
          ApiService.get("/Trabajador/ObtenerComerciales"),
          ApiService.get("/Producto/ObtenerProductosCompaniaRamos"),
          ApiService.get("/PolizaEstado/Obtener"),
          ApiService.get("/Departamento/Obtener"),
          ApiService.get("/Garantia/Obtener"),
          ApiService.get("/Moneda/Obtener"),
          ApiService.get("/FormaPago/Obtener"),
          ApiService.get("/TipoVigencia/Obtener"),
        ]);
        setTiposVigencia(resTipoVigencia.data || []);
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
      } catch (err) {
        // Antes esto se tragaba el error: los combos quedaban vacíos y la pantalla parecía
        // rota sin decir por qué.
        setEjecutivos([]);
        setEstados([]);
        setCiudades([]);
        setDataList([]);
        setCompanias([]);
        setMonedas([]);
        setFormasPago([]);
        setTiposVigencia([]);
        setErrorCombos(
          err.response?.data?.message ||
            "No se pudieron cargar los catálogos. Recargue la página o avise a soporte."
        );
      }
    };
    loadCombos();
  }, []);

  // Muestra de quién es la póliza en lugar de dejar solo el número interno de cliente.
  useEffect(() => {
    const id = polizaData?.idCliente;
    if (!id) {
      setCliente(null);
      return;
    }
    let vigente = true;
    ApiService.get(`/Cliente/Obtener?clienteId=${id}`)
      .then((r) => vigente && setCliente(r.data || null))
      .catch(() => vigente && setCliente(null));
    return () => {
      vigente = false;
    };
  }, [polizaData?.idCliente]);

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
    setArchivoDeCorreo("");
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

    // El backend arma el prompt con la compañía y el movimiento elegidos. Enviarlos vacíos
    // hacía que el análisis se ejecutara igual, con un prompt incompleto y resultados poco
    // confiables, así que se validan acá.
    const faltantes = [
      [!form.ejecutivoId, "Ejecutivo"],
      [!form.companiaId, "Compañía"],
      [!form.productoId, "Producto"],
      [!form.polizaEstadoId, "Estado Póliza"],
      [!form.ciudadId, "Ciudad"],
      [!form.archivo, "Archivo PDF"],
    ]
      .filter(([falta]) => falta)
      .map(([, nombre]) => nombre);

    if (faltantes.length > 0) {
      Swal.fire("Faltan datos", `Complete: ${faltantes.join(", ")}.`, "warning");
      return;
    }

    setLoading(true);
    setAdvertencias([]);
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
      setAdvertencias(res.data?.advertencias || []);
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
    // Lo que se va a guardar lo completó un modelo a partir de un PDF, así que conviene
    // que el usuario confirme, y bloquear lo que sabemos que va a fallar.
    const bloqueantes = [
      [!polizaData?.numero, "el número de póliza"],
      [!polizaData?.idCliente, "el cliente"],
      [!polizaData?.idMoneda, "la moneda"],
      [!polizaData?.fechaInicioVigencia, "el inicio de vigencia"],
      [!polizaData?.fechaFinVigencia, "el fin de vigencia"],
    ]
      .filter(([falta]) => falta)
      .map(([, nombre]) => nombre);

    if (bloqueantes.length > 0) {
      Swal.fire("Faltan datos", `Debe completar ${bloqueantes.join(", ")}.`, "warning");
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: "¿Registrar la póliza?",
      html:
        `Se creará la póliza <b>${polizaData.numero}</b>` +
        (cliente?.razonSocial ? ` de <b>${cliente.razonSocial}</b>` : "") +
        `, con ${polizaData.polizaPrimaCuotas?.length || 0} cuota(s).` +
        (advertencias.length
          ? `<br><br><span style="color:#b45309">Hay ${advertencias.length} advertencia(s) del análisis.</span>`
          : ""),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Registrar",
      cancelButtonText: "Revisar",
    });
    if (!isConfirmed) return;

    try {
      setLoading(true);
      await ApiService.post("/Poliza/Crear", polizaData);
      Swal.fire("Éxito", "Póliza registrada correctamente", "success");
      setPolizaData(null);
      setAdvertencias([]);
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
    // Antes decía "max-w-3x12", que no es una clase de Tailwind y no existía en el CSS
    // compilado: el contenedor no tenía ancho máximo y el formulario se estiraba a
    // pantalla completa.
    <div className="max-w-7xl mx-auto bg-white rounded-2xl p-8 shadow">
      <h1 className="text-2xl font-bold mb-6">Registro de Póliza desde PDF</h1>

      {errorCombos && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorCombos}
        </div>
      )}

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
            {archivoDeCorreo && (
              <p className="mt-1 text-xs text-violet-700">
                Cargado desde el correo: <strong>{archivoDeCorreo}</strong>.
                Selecciona otro archivo si deseas reemplazarlo.
              </p>
            )}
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

          {advertencias.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <p className="font-semibold">
                El análisis no pudo resolver {advertencias.length} dato(s):
              </p>
              <ul className="mt-1 list-disc pl-5 space-y-0.5">
                {advertencias.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
              <p className="mt-1 text-xs">
                Complételos abajo antes de registrar. Lo que no aparece acá se leyó del documento.
              </p>
            </div>
          )}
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
              {/* El campo guarda un identificador interno; sin el nombre al lado, el
                  usuario no tiene forma de saber si apunta al cliente correcto. */}
              <p className={`mt-1 text-xs ${cliente ? "text-slate-500" : "text-amber-700"}`}>
                {cliente
                  ? `${cliente.numeroDocumento || ""} · ${cliente.razonSocial || ""}`
                  : polizaData.idCliente
                  ? "No se encontró ese cliente."
                  : "Sin cliente asignado: regístrelo y vuelva a analizar el documento."}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Tipo Vigencia
              </label>
              <select
                name="idTipoVigencia"
                value={polizaData.idTipoVigencia ?? ""}
                onChange={handleDataChange}
                className="form-select w-full">
                <option value="">Seleccione...</option>
                {tiposVigencia.map((t) => (
                  <option key={t.tipoVigenciaId ?? t.id} value={t.tipoVigenciaId ?? t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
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
