import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ApiService from "../../../services/api";
import Swal from "sweetalert2";

export default function PersonalNomina({ polizaId, plantillaUrl }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({
    id: null,
    dni: "",
    nombre: "",
    apellidoPaterno: "",
    apellidoMaterno: "",
    sueldo: "",
    fechaNacimiento: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();
  const loadData = async () => {
    try {
      const response = await ApiService.get("/ExtractoPersonalItem", {
        polizaId,
        page,
        pageSize,
      });
      setRows(response.data || []);
      setTotal(response.total || 0);
    } catch {
      setRows([]);
      setTotal(0);
    }
  };

  useEffect(() => {
    loadData();
  }, [polizaId, page, pageSize]);
  const openNew = () => {
    setEditingIndex(null);
    setForm({
      id: null,
      dni: "",
      nombre: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      sueldo: "",
      fechaNacimiento: "",
    });
    setModalOpen(true);
  };

  const openEdit = (index) => {
    const row = rows[index];
    setEditingIndex(index);
    debugger;
    setForm({
      id: row.id,
      dni: row.dni || "",
      nombre: row.nombre || "",
      apellidoPaterno: row.apellidoPaterno || "",
      apellidoMaterno: row.apellidoMaterno || "",
      sueldo: row.sueldo != null ? String(row.sueldo) : "",
      fechaNacimiento: row.fechaNacimiento.substring(0, 10) || "",
    });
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
      await ApiService.delete(`/ExtractoPersonalItem/Eliminar/${id}`);
      await loadData();
      Swal.fire("Eliminado", "Registro eliminado correctamente.", "success");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = {
      dni: "DNI",
      nombre: "Nombre",
      apellidoPaterno: "Apellido Paterno",
      apellidoMaterno: "Apellido Materno",
      sueldo: "Sueldo",
      fechaNacimiento: "Fecha de Nacimiento",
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
    const payload = {
      IdPoliza: polizaId ? Number(polizaId) : null,
      Dni: form.dni?.trim() || null,
      Nombre: form.nombre?.trim() || null,
      ApellidoPaterno: form.apellidoPaterno?.trim() || null,
      ApellidoMaterno: form.apellidoMaterno?.trim() || null,
      Sueldo: form.sueldo ? Number(form.sueldo) : null,
      FechaNacimiento: form.fechaNacimiento || null,
    };
    try {
      debugger;
      if (editingIndex !== null) {
        payload.Id = form.id;
        await ApiService.put("/ExtractoPersonalItem/Editar", payload);
        Swal.fire(
          "Actualizado",
          "Registro actualizado correctamente.",
          "success"
        );
      } else {
        await ApiService.post("/ExtractoPersonalItem/Crear", payload);
        Swal.fire("Registrado", "Registro creado correctamente.", "success");
      }
      setModalOpen(false);
      setEditingIndex(null);
      await loadData();
    } catch {
      Swal.fire("Error", "No se pudo guardar el registro.", "error");
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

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
    formData.append("IdPoliza", polizaId);

    Swal.fire({
      title: "Procesando...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await ApiService.post("/ExtractoPersonalItem/ProcesarTrama", formData, {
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
        <h1 className="text-lg font-semibold">Personal Nómina</h1>
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={openNew}>
            Nuevo
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() => navigate(`/documentos/PERSONAL_NOMINA/${polizaId}`)}>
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
                DNI
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Nombre
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Apellido Paterno
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Apellido Materno
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Sueldo
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Fecha de Nacimiento
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-2" colSpan={7}>
                  Sin registros
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="px-4 py-2 text-sm">{row.dni}</td>
                  <td className="px-4 py-2 text-sm">{row.nombre}</td>
                  <td className="px-4 py-2 text-sm">{row.apellidoPaterno}</td>
                  <td className="px-4 py-2 text-sm">{row.apellidoMaterno}</td>
                  <td className="px-4 py-2 text-sm">{row.sueldo}</td>
                  <td className="px-4 py-2 text-sm">
                    {row.fechaNacimiento.substring(0, 10)}
                  </td>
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
            <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  DNI
                </label>
                <input
                  type="text"
                  name="dni"
                  className="form-input w-full"
                  value={form.dni}
                  onChange={handleChange}
                  placeholder="DNI"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  className="form-input w-full"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Nombre"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Apellido Paterno
                </label>
                <input
                  type="text"
                  name="apellidoPaterno"
                  className="form-input w-full"
                  value={form.apellidoPaterno}
                  onChange={handleChange}
                  placeholder="Apellido Paterno"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Apellido Materno
                </label>
                <input
                  type="text"
                  name="apellidoMaterno"
                  className="form-input w-full"
                  value={form.apellidoMaterno}
                  onChange={handleChange}
                  placeholder="Apellido Materno"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Sueldo
                </label>
                <input
                  type="number"
                  name="sueldo"
                  className="form-input w-full"
                  value={form.sueldo}
                  onChange={handleChange}
                  placeholder="Sueldo"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Fecha de Nacimiento
                </label>
                <input
                  type="date"
                  name="fechaNacimiento"
                  className="form-input w-full"
                  value={form.fechaNacimiento}
                  onChange={handleChange}
                  placeholder="Fecha de Nacimiento"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 mt-8">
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
