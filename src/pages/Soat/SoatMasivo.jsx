import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import Swal from "sweetalert2";

export default function SoatMasivo() {
  const [soats, setSoats] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const loadSoats = async () => {
    setLoading(true);
    try {
      const { data, total: totalItems } = await ApiService.get("/Soat", {
        page,
        pageSize,
        search,
      });
      setSoats(data);
      setTotal(totalItems);
    } catch {
      setSoats([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSoats();
  }, [page, search]);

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
    formData.append("Archivo", file);

    Swal.fire({
      title: "Procesando...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await ApiService.post("/Soat/Importar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      Swal.fire("Importado", "Archivo importado correctamente.", "success");
      loadSoats();
    } catch {
      Swal.fire("Error", "No se pudo importar el archivo.", "error");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">SOAT</h1>
        <div>
          <input
            id="excel-input"
            type="file"
            accept=".xls,.xlsx"
            className="hidden"
            onChange={handleFileUpload}
          />
          <label
            htmlFor="excel-input"
            className="bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer"
          >
            Importar Excel
          </label>
        </div>
      </div>
      <input
        className="form-input mb-4 w-full"
        placeholder="Buscar SOAT..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
      />
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-[700px] w-full bg-white divide-y divide-gray-200 text-sm">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">N°</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Cliente</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Compañía</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Producto</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Ramo</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Inicio Vigencia</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Fin Vigencia</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-8">
                  Cargando...
                </td>
              </tr>
            ) : soats.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8">
                  Sin resultados
                </td>
              </tr>
            ) : (
              soats.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{s.numero}</td>
                  <td className="px-4 py-2">{s.razonSocial}</td>
                  <td className="px-4 py-2">{s.companiaNombre}</td>
                  <td className="px-4 py-2">{s.nombreProducto}</td>
                  <td className="px-4 py-2">{s.ramoNombre}</td>
                  <td className="px-4 py-2">{s.fechaInicioVigencia?.substring(0, 10)}</td>
                  <td className="px-4 py-2">{s.fechaFinVigencia?.substring(0, 10)}</td>
                  <td className="px-4 py-2">{s.estado}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end items-center mt-4 gap-2">
        <button
          className="px-2 py-1 bg-gray-100 rounded disabled:opacity-60"
          onClick={() => setPage(page - 1)}
          disabled={page === 1}
        >
          {"<"}
        </button>
        <span className="mx-2 text-sm">
          Página {page} de {Math.ceil(total / pageSize) || 1}
        </span>
        <button
          className="px-2 py-1 bg-gray-100 rounded disabled:opacity-60"
          onClick={() => setPage(page + 1)}
          disabled={page * pageSize >= total}
        >
          {">"}
        </button>
      </div>
    </div>
  );
}

