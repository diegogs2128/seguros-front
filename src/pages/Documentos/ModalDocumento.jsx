import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";

export default function ModalDocumento({
  open,
  documento,
  onClose,
  onSaved,
  tipos = [],
  modulo,
  referenciaId,
}) {
  const [form, setForm] = useState({
    tipoDocumentoId: "",
    observacion: "",
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (open) {
      if (documento) {
        setForm({
          tipoDocumentoId: documento.idTipoDocumento,
          observacion: documento.observacion || "",
        });
      } else {
        setForm({ tipoDocumentoId: "", observacion: "" });
      }
      setFile(null);
    }
  }, [open, documento]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("IdTipoDocumento", form.tipoDocumentoId);
    fd.append("ModuloTipo", modulo);
    fd.append("IdModuloReferencia", referenciaId);
    fd.append("Observacion", form.observacion);
    if (file) fd.append("Archivo", file);
    if (documento) fd.append("IdDocumento", documento.idDocumento);

    const config = { headers: { "Content-Type": "multipart/form-data" } };
    if (documento) {
      await ApiService.put("/Documento/Editar", fd, config);
    } else {
      await ApiService.post("/Documento/Crear", fd, config);
    }
    onSaved();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-auto p-8 relative">
        <button
          className="absolute top-4 right-6 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-6 text-slate-800">
          {documento ? "Editar Documento" : "Nuevo Documento"}
        </h2>
        <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Tipo de Archivo
            </label>
            <select
              className="form-select w-full"
              value={form.tipoDocumentoId}
              onChange={(e) =>
                setForm({ ...form, tipoDocumentoId: e.target.value })
              }
              required
            >
              <option value="">Seleccione...</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Observación
            </label>
            <input
              type="text"
              className="form-input w-full"
              value={form.observacion}
              onChange={(e) =>
                setForm({ ...form, observacion: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Archivo
            </label>
            <input
              type="file"
              className="form-input w-full"
              onChange={(e) => setFile(e.target.files[0])}
              {...(documento ? {} : { required: true })}
            />
          </div>
          <div className="flex justify-end gap-3 mt-8">
            <button
              type="button"
              className="bg-gray-100 px-6 py-2 rounded hover:bg-gray-200"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
