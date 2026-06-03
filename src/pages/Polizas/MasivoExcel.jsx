import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  ArrowPathIcon,
  BuildingOffice2Icon,
  DocumentArrowUpIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import ApiService from "../../services/api";

const PROCESS_ENDPOINT = "/PolizaExcel/Recepcionar";

export default function MasivoExcel() {
  const [form, setForm] = useState({
    companiaId: "",
    ramoId: "",
    productoId: "",
  });
  const [companias, setCompanias] = useState([]);
  const [ramos, setRamos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [archivo, setArchivo] = useState(null);
  const [loadingCombos, setLoadingCombos] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarCombos = async () => {
      setLoadingCombos(true);
      setError("");

      try {
        const companiaRes = await ApiService.get(
          "/Producto/ObtenerProductosCompaniaRamos"
        );

        const productsByCompany = Array.isArray(companiaRes.data)
          ? companiaRes.data
          : [];
        const uniqueCompanias = Array.from(
          new Map(
            productsByCompany.map((item) => [
              item.idCompania,
              item.companiaNombre,
            ])
          ).entries()
        ).map(([idCompania, companiaNombre]) => ({
          idCompania,
          companiaNombre,
        }));

        setDataList(productsByCompany);
        setCompanias(uniqueCompanias);
      } catch (err) {
        setDataList([]);
        setCompanias([]);
        setRamos([]);
        setProductos([]);
        setError(
          err.response?.data?.message || "No se pudieron cargar los combos."
        );
      } finally {
        setLoadingCombos(false);
      }
    };

    cargarCombos();
  }, []);

  useEffect(() => {
    if (!form.companiaId) {
      setRamos([]);
      setProductos([]);
      setForm((current) => ({ ...current, ramoId: "", productoId: "" }));
      return;
    }

    const filteredRamos = dataList
      .filter((item) => item.idCompania === Number(form.companiaId))
      .map((item) => ({ idRamo: item.idRamo, ramoNombre: item.ramoNombre }));
    const uniqueRamos = Array.from(
      new Map(filteredRamos.map((ramo) => [ramo.idRamo, ramo.ramoNombre]))
        .entries()
    ).map(([idRamo, ramoNombre]) => ({ idRamo, ramoNombre }));

    setRamos(uniqueRamos);
    setProductos([]);
    setForm((current) => ({ ...current, ramoId: "", productoId: "" }));
  }, [form.companiaId, dataList]);

  useEffect(() => {
    if (!form.companiaId || !form.ramoId) {
      setProductos([]);
      setForm((current) => ({ ...current, productoId: "" }));
      return;
    }

    const filteredProductos = dataList
      .filter(
        (item) =>
          item.idCompania === Number(form.companiaId) &&
          item.idRamo === Number(form.ramoId)
      )
      .map((item) => ({
        idProducto: item.idProducto,
        nombreProducto: item.nombreProducto,
      }));
    const uniqueProductos = Array.from(
      new Map(
        filteredProductos.map((producto) => [
          producto.idProducto,
          producto.nombreProducto,
        ])
      ).entries()
    ).map(([idProducto, nombreProducto]) => ({
      idProducto,
      nombreProducto,
    }));

    setProductos(uniqueProductos);
    setForm((current) => ({ ...current, productoId: "" }));
  }, [form.companiaId, form.ramoId, dataList]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.companiaId) {
      setError("Debe seleccionar una compania.");
      return;
    }

    if (!archivo) {
      setError("Debe seleccionar un archivo Excel.");
      return;
    }

    const formData = new FormData();
    formData.append("IdCompania", form.companiaId);
    formData.append("IdRamo", form.ramoId);
    formData.append("IdProducto", form.productoId);
    formData.append("Archivo", archivo);

    setProcessing(true);
    try {
      const result = await ApiService.post(PROCESS_ENDPOINT, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const message =
        result?.message ||
        (typeof result?.data === "string" ? result.data : null) ||
        "Archivo procesado correctamente.";

      await Swal.fire("Procesado", message, "success");
      setForm({
        companiaId: "",
        ramoId: "",
        productoId: "",
      });
      setArchivo(null);
      event.target.reset();
    } catch (err) {
      const message =
        err.response?.data?.message || "No se pudo procesar el archivo Excel.";
      setError(message);
      Swal.fire("Error", message, "error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.2em] text-violet-600">
          Importacion masiva
        </p>
        <h1 className="text-2xl font-semibold text-gray-900">
          Carga masiva de polizas
        </h1>
        <p className="text-sm text-gray-500">
          Selecciona los datos de la poliza y carga el archivo Excel que sera
          procesado.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="block text-sm font-medium text-gray-700">
            Compania
            <div className="relative mt-1">
              <BuildingOffice2Icon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <select
                name="companiaId"
                value={form.companiaId}
                onChange={handleChange}
                className="form-select w-full rounded-lg border-gray-200 bg-white pl-10 text-sm shadow-sm focus:border-violet-300 focus:ring-violet-500"
                disabled={loadingCombos || processing}
                required
              >
                <option value="">
                  {loadingCombos ? "Cargando companias..." : "Seleccione..."}
                </option>
                {companias.map((compania) => (
                  <option key={compania.idCompania} value={compania.idCompania}>
                    {compania.companiaNombre}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Ramo
            <div className="relative mt-1">
              <Squares2X2Icon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <select
                name="ramoId"
                value={form.ramoId}
                onChange={handleChange}
                className="form-select w-full rounded-lg border-gray-200 bg-white pl-10 text-sm shadow-sm focus:border-violet-300 focus:ring-violet-500"
                disabled={loadingCombos || processing || !ramos.length}
                required
              >
                <option value="">Seleccione...</option>
                {ramos.map((ramo) => (
                  <option key={ramo.idRamo} value={ramo.idRamo}>
                    {ramo.ramoNombre}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Producto
            <div className="relative mt-1">
              <Squares2X2Icon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <select
                name="productoId"
                value={form.productoId}
                onChange={handleChange}
                className="form-select w-full rounded-lg border-gray-200 bg-white pl-10 text-sm shadow-sm focus:border-violet-300 focus:ring-violet-500"
                disabled={loadingCombos || processing || !productos.length}
                required
              >
                <option value="">Seleccione...</option>
                {productos.map((producto) => (
                  <option key={producto.idProducto} value={producto.idProducto}>
                    {producto.nombreProducto}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Archivo Excel
            <div className="relative mt-1">
              <DocumentArrowUpIcon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="file"
                accept=".xls,.xlsx"
                onChange={(event) => setArchivo(event.target.files?.[0] || null)}
                className="form-input w-full rounded-lg border-gray-200 bg-white pl-10 text-sm shadow-sm file:mr-4 file:rounded-md file:border-0 file:bg-violet-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-violet-700 hover:file:bg-violet-100 focus:border-violet-300 focus:ring-violet-500"
                disabled={processing}
                required
              />
            </div>
          </label>
        </div>

        {archivo && (
          <p className="mt-3 text-sm text-gray-500">
            Archivo seleccionado:{" "}
            <span className="font-medium text-gray-800">{archivo.name}</span>
          </p>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={
              processing ||
              loadingCombos ||
              !form.companiaId ||
              !form.ramoId ||
              !form.productoId ||
              !archivo
            }
            className="inline-flex items-center gap-2 rounded-lg border border-transparent bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing && <ArrowPathIcon className="h-5 w-5 animate-spin" />}
            {processing ? "Procesando..." : "Procesar"}
          </button>
        </div>
      </form>
    </div>
  );
}
