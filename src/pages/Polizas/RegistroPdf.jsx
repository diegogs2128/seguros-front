import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import Swal from "sweetalert2";

export default function RegistroPdf() {
  const [ejecutivos, setEjecutivos] = useState([]);
  const [companias, setCompanias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [ciudades, setCiudades] = useState([]);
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
        const [resEjecutivos, resProductos, resEstados, resCiudades] =
          await Promise.all([
            ApiService.get("/Trabajador/ObtenerComerciales"),
            ApiService.get("/Producto/ObtenerProductosCompaniaRamos"),
            ApiService.get("/PolizaEstado/Obtener"),
            ApiService.get("/Departamento/Obtener"),
          ]);
        setEjecutivos(resEjecutivos.data || []);
        setEstados(resEstados.data || []);
        setCiudades(resCiudades.data || []);
        setDataList(resProductos.data || []);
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

  const handleDataChange = (e) => {
    const { name, value } = e.target;
    const parsed =
      value === "" ? null : isNaN(Number(value)) ? value : Number(value);

    setPolizaData((d) => ({ ...d, [name]: parsed }));
  };

  const handleNestedChange = (section, e) => {
    const { name, value } = e.target;
    const parsed =
      value === "" ? null : isNaN(Number(value)) ? value : Number(value);
    setPolizaData((d) => ({
      ...d,
      [section]: { ...d[section], [name]: parsed },
    }));
  };

  const handleArrayChange = (section, index, e) => {
    const { name, value } = e.target;
    const parsed =
      value === "" ? null : isNaN(Number(value)) ? value : Number(value);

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
      setPolizaData(res.data?.data ?? null);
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
    <div className="max-w-3xl2 mx-auto bg-white rounded-2xl p-8 shadow">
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
            {Object.entries(polizaData)
              .filter(
                ([k, v]) =>
                  typeof v !== "object" && !k.toLowerCase().startsWith("id")
              )
              .map(([k, v]) => (
                <div key={k}>
                  <label className="block text-sm font-medium mb-1">{k}</label>

                  <input
                    name={k}
                    value={v ?? ""}
                    onChange={handleDataChange}
                    className="form-input w-full"
                  />
                </div>
              ))}
          </div>

          {polizaData.polizaColaborador && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">
                Poliza Colaborador
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(polizaData.polizaColaborador)
                  .filter(([k]) => !k.toLowerCase().startsWith("id"))
                  .map(([k, v]) => (
                    <div key={k}>
                      <label className="block text-sm font-medium mb-1">
                        {k}
                      </label>
                      <input
                        name={k}
                        value={v ?? ""}
                        onChange={(e) =>
                          handleNestedChange("polizaColaborador", e)
                        }
                        className="form-input w-full"
                      />
                    </div>
                  ))}
              </div>
            </div>
          )}

          {polizaData.polizaComision && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">Poliza Comision</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(polizaData.polizaComision)
                  .filter(([k]) => !k.toLowerCase().startsWith("id"))
                  .map(([k, v]) => (
                    <div key={k}>
                      <label className="block text-sm font-medium mb-1">
                        {k}
                      </label>
                      <input
                        name={k}
                        value={v ?? ""}
                        onChange={(e) =>
                          handleNestedChange("polizaComision", e)
                        }
                        className="form-input w-full"
                      />
                    </div>
                  ))}
              </div>
            </div>
          )}

          {polizaData.polizaPrima && (
            <div>
              <h3 className="text-lg font-medium mt-6 mb-2">Poliza Prima</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(polizaData.polizaPrima)
                  .filter(([k]) => !k.toLowerCase().startsWith("id"))
                  .map(([k, v]) => (
                    <div key={k}>
                      <label className="block text-sm font-medium mb-1">
                        {k}
                      </label>
                      <input
                        name={k}
                        value={v ?? ""}
                        onChange={(e) => handleNestedChange("polizaPrima", e)}
                        className="form-input w-full"
                      />
                    </div>
                  ))}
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
                      {Object.keys(polizaData.polizaPrimaCuotas[0])
                        .filter((h) => !h.toLowerCase().startsWith("id"))
                        .map((h) => (
                          <th key={h} className="border px-2 py-1">
                            {h}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {polizaData.polizaPrimaCuotas.map((row, i) => (
                      <tr key={i}>
                        {Object.entries(row)
                          .filter(([k]) => !k.toLowerCase().startsWith("id"))
                          .map(([k, v]) => (
                            <td key={k} className="border px-2 py-1">
                              <input
                                name={k}
                                value={v ?? ""}
                                onChange={(e) =>
                                  handleArrayChange("polizaPrimaCuotas", i, e)
                                }
                                className="form-input w-full"
                              />
                            </td>
                          ))}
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
                      {Object.keys(polizaData.listaUnidades[0])
                        .filter((h) => !h.toLowerCase().startsWith("id"))
                        .map((h) => (
                          <th key={h} className="border px-2 py-1">
                            {h}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {polizaData.listaUnidades.map((row, i) => (
                      <tr key={i}>
                        {Object.entries(row)
                          .filter(([k]) => !k.toLowerCase().startsWith("id"))
                          .map(([k, v]) => (
                            <td key={k} className="border px-2 py-1">
                              <input
                                name={k}
                                value={v ?? ""}
                                onChange={(e) =>
                                  handleArrayChange("listaUnidades", i, e)
                                }
                                className="form-input w-full"
                              />
                            </td>
                          ))}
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
