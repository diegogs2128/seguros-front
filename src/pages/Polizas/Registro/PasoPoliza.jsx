import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";
import AsyncSelect from "react-select/async";
import { addMonths, addYears, format } from "date-fns";
import Swal from "sweetalert2";

export default function PasoPoliza({ clienteId, onNext, onBack, dataInicial }) {
  const [companias, setCompanias] = useState([]);
  const [ramos, setRamos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ejecutivos, setEjecutivos] = useState([]);
  const [garantias, setGarantias] = useState([]);
  const [monedas, setMonedas] = useState([]);
  const [tipoVigencias, setTipoVigencias] = useState([]);
  const [selectedPoliza, setSelectedPoliza] = useState(null);
  const [idCliente, setIdCliente] = useState(null);

  const [ciudades, setCiudades] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    numero: dataInicial?.numero || "",
    certificado: dataInicial?.certificado || "",
    fechaSolicitud: dataInicial?.fechaSolicitud || "",
    fechaAceptacionPoliza: dataInicial?.fechaAceptacionPoliza || "",
    fechaEntregaPoliza: dataInicial?.fechaEntregaPoliza || "",
    moneda: dataInicial?.moneda || "",
    tipoVigencia: dataInicial?.tipoVigencia || "",
    fechaEmision: dataInicial?.fechaEmision || "",
    desde: dataInicial?.desde || "",
    hasta: dataInicial?.hasta || "",
    companiaId: dataInicial?.companiaId || "",
    ramoId: dataInicial?.ramoId || "",
    productoId: dataInicial?.productoId || "",
    ejecutivoId: dataInicial?.ejecutivoId || "",
    garantias: dataInicial?.garantias || "",
    ciudadId: dataInicial?.ciudadId || "",
    descripcion: dataInicial?.descripcion || "",
    polizaVinculadaId: dataInicial?.polizaVinculadaId || "",
    clienteId: clienteId || "",
  });

  useEffect(() => {
    cargarDataInicial();
    setIdCliente(clienteId);
  }, [idCliente]);

  const cargarDataInicial = async () => {
    try {
      const [
        resComerciales,
        resDepartamentos,
        resGarantias,
        resMonedas,
        resTipoVigencia,
      ] = await Promise.all([
        ApiService.get("/Trabajador/ObtenerComerciales"),
        ApiService.get("/Departamento/Obtener"),
        ApiService.get("/Garantia/Obtener"),
        ApiService.get(`/Moneda/Obtener`),
        ApiService.get(`/TipoVigencia/Obtener`),
      ]);
      setEjecutivos(resComerciales.data);
      setCiudades(resDepartamentos.data);
      setGarantias(resGarantias.data);
      setMonedas(resMonedas.data);
      setTipoVigencias(resTipoVigencia.data);
    } catch {
      setEjecutivos([]);
      setCiudades([]);
      setGarantias([]);
      setMonedas([]);
      setTipoVigencias([]);
    }
  };

  useEffect(() => {
    ApiService.get("/Producto/ObtenerProductosCompaniaRamos").then(
      ({ data }) => {
        setDataList(data);
        const uniqueComps = Array.from(
          new Map(data.map((d) => [d.idCompania, d.companiaNombre])).entries()
        ).map(([idCompania, companiaNombre]) => ({
          idCompania,
          companiaNombre,
        }));
        setCompanias(uniqueComps);
      }
    );
  }, []);

  useEffect(() => {
    if (form.companiaId) {
      const filteredRamos = dataList
        .filter((d) => d.idCompania === +form.companiaId)
        .map((d) => ({ idRamo: d.idRamo, ramoNombre: d.ramoNombre }));
      const uniqueRamos = Array.from(
        new Map(filteredRamos.map((r) => [r.idRamo, r.ramoNombre])).entries()
      ).map(([idRamo, ramoNombre]) => ({ idRamo, ramoNombre }));
      setRamos(uniqueRamos);
    } else {
      setRamos([]);
    }
    setForm((f) => ({ ...f, ramoId: "", productoId: "" }));
    setProductos([]);
  }, [form.companiaId, dataList]);

  useEffect(() => {
    if (form.companiaId && form.ramoId) {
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
    } else {
      setProductos([]);
    }
    setForm((f) => ({ ...f, productoId: "" }));
  }, [form.ramoId, form.companiaId, dataList]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((err) => ({ ...err, [name]: "" }));
  };

  useEffect(() => {
    if (!form.desde || !form.tipoVigencia) return;

    const tipo = tipoVigencias.find(
      (t) => t.id === Number(form.tipoVigencia)
    );
    if (!tipo) return;

    const desdeDate = new Date(form.desde);
    const nombre = tipo.nombre.toUpperCase();
    let hastaDate = null;

    if (nombre.includes("ANUAL")) {
      hastaDate = addYears(desdeDate, 1);
    } else if (nombre.includes("SEMESTRAL")) {
      hastaDate = addMonths(desdeDate, 6);
    } else if (nombre.includes("TRIMESTRAL")) {
      hastaDate = addMonths(desdeDate, 3);
    } else if (nombre.includes("MENSUAL")) {
      hastaDate = addMonths(desdeDate, 1);
    } else if (nombre.includes("PERIODICA")) {
      hastaDate = addYears(desdeDate, 1);
    }

    if (hastaDate) {
      setForm((f) => ({ ...f, hasta: format(hastaDate, "yyyy-MM-dd") }));
    }
  }, [form.desde, form.tipoVigencia, tipoVigencias]);

  const validate = () => {
    const fieldLabels = {
      numero: "Número",
      fechaSolicitud: "Fecha de solicitud",
      fechaAceptacionPoliza: "Fecha de aceptación",
      fechaEntregaPoliza: "Fecha de entrega",
      moneda: "Moneda",
      tipoVigencia: "Tipo de vigencia",
      fechaEmision: "Fecha de emisión",
      desde: "Desde",
      hasta: "Hasta",
      companiaId: "Compañía",
      ramoId: "Ramo",
      productoId: "Producto",
      ejecutivoId: "Ejecutivo",
    };
    const newErrors = {};
    const missing = [];
    Object.keys(fieldLabels).forEach((field) => {
      if (!form[field]) {
        newErrors[field] = "Este campo es obligatorio";
        missing.push(fieldLabels[field]);
      }
    });
    setErrors(newErrors);
    return missing;
  };

  const loadOptions = async (inputValue, callback) => {
    if (!inputValue || inputValue.length < 3) {
      callback([]);
      return;
    }
    const res = await ApiService.get("/Poliza/Buscar", {
      numero: inputValue,
    });
    const options = res.data.map((p) => ({
      value: p.id,
      label: p.numero,
    }));
    callback(options);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const missing = validate();
    if (missing.length) {
      Swal.fire(
        "Campos obligatorios",
        `Faltan: ${missing.join(', ')}`,
        "warning"
      );
      return;
    }
    onNext({
      ...form,
      idCliente,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-white rounded-xl p-6 shadow space-y-8">
        {/* 1. Identificador */}
        <div>
          <h2 className="font-semibold text-lg mb-3">
            Identificador de póliza
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Número *</label>
              <input
                name="numero"
                value={form.numero}
                onChange={handleChange}
                className="form-input w-full"
                placeholder="N° Póliza"
              />
              {errors.numero && (
                <p className="text-red-600 text-sm">{errors.numero}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Certificado</label>
              <input
                name="certificado"
                value={form.certificado}
                onChange={handleChange}
                className="form-input w-full"
                placeholder="N° Certificado (opcional)"
              />
            </div>
          </div>
        </div>

        {/* 2. Fechas */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Fechas de póliza</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              ["fechaSolicitud", "Solicitud"],
              ["fechaAceptacionPoliza", "Aceptación"],
              ["fechaEntregaPoliza", "Entrega"],
            ].map(([name, label]) => (
              <div key={name}>
                <label className="text-sm font-medium">Fecha {label} *</label>
                <input
                  type="date"
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className="form-input w-full"
                />
                {errors[name] && (
                  <p className="text-red-600 text-sm">{errors[name]}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Moneda/Vigencia */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Moneda y vigencia</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Moneda *</label>
              <select
                name="moneda"
                value={form.moneda}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                {monedas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
              {errors.moneda && (
                <p className="text-red-600 text-sm">{errors.moneda}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Tipo Vigencia *</label>
              <select
                name="tipoVigencia"
                value={form.tipoVigencia}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                {tipoVigencias.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
              {errors.tipoVigencia && (
                <p className="text-red-600 text-sm">{errors.tipoVigencia}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Fecha Emisión *</label>
              <input
                type="date"
                name="fechaEmision"
                value={form.fechaEmision}
                onChange={handleChange}
                className="form-input w-full"
              />
              {errors.fechaEmision && (
                <p className="text-red-600 text-sm">{errors.fechaEmision}</p>
              )}
            </div>
          </div>
        </div>

        {/* 4. Periodos */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Periodos de vigencia</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Desde *</label>
              <input
                type="date"
                name="desde"
                value={form.desde}
                onChange={handleChange}
                className="form-input w-full"
              />
              {errors.desde && (
                <p className="text-red-600 text-sm">{errors.desde}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Hasta *</label>
              <input
                type="date"
                name="hasta"
                value={form.hasta}
                onChange={handleChange}
                className="form-input w-full"
              />
              {errors.hasta && (
                <p className="text-red-600 text-sm">{errors.hasta}</p>
              )}
            </div>
          </div>
        </div>

        {/* 5. Compañía */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Datos de compañía</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Compañía *</label>
              <select
                name="companiaId"
                value={form.companiaId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                {companias.map((c) => (
                  <option key={c.idCompania} value={c.idCompania}>
                    {c.companiaNombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Ramo *</label>
              <select
                name="ramoId"
                value={form.ramoId}
                onChange={handleChange}
                className="form-select w-full"
                disabled={!ramos.length}
              >
                <option value="">Seleccione</option>
                {ramos.map((r) => (
                  <option key={r.idRamo} value={r.idRamo}>
                    {r.ramoNombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Producto *</label>
              <select
                name="productoId"
                value={form.productoId}
                onChange={handleChange}
                className="form-select w-full"
                disabled={!productos.length}
              >
                <option value="">Seleccione</option>
                {productos.map((p) => (
                  <option key={p.idProducto} value={p.idProducto}>
                    {p.nombreProducto}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 6. Complementarios */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Datos complementarios</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Ejecutivo *</label>
              <select
                name="ejecutivoId"
                value={form.ejecutivoId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                {ejecutivos.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
              {errors.ejecutivoId && (
                <p className="text-red-600 text-sm">{errors.ejecutivoId}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Garantías </label>
              <select
                name="garantias"
                value={form.garantiaId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione</option>
                {garantias.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
              {errors.garantias && (
                <p className="text-red-600 text-sm">{errors.garantiaId}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Ciudad</label>
              <select
                name="ciudadId"
                value={form.ciudadId}
                onChange={handleChange}
                className="form-select w-full"
              >
                <option value="">Seleccione (opcional)</option>
                {ciudades.map((c) => (
                  <option key={c.departamentoId} value={c.departamentoId}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="text-sm font-medium">Descripción</label>
              <input
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                className="form-input w-full"
                placeholder="Opcional"
              />
            </div>
            <div className="md:col-span-3">
              <label className="text-sm font-medium">Póliza vinculada</label>
              <AsyncSelect
                cacheOptions
                loadOptions={loadOptions}
                defaultOptions={false}
                value={selectedPoliza}
                onChange={(option) => {
                  setSelectedPoliza(option);
                  setForm((f) => ({
                    ...f,
                    polizaVinculadaId: option ? option.value : "",
                  }));
                }}
                isClearable
                placeholder="Buscar póliza vinculada..."
                noOptionsMessage={() => "No hay pólizas"}
              />
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Anterior
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold"
          >
            Siguiente
          </button>
        </div>
      </div>
    </form>
  );
}
