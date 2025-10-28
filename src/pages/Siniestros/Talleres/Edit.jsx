import React, { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";

export default function EditTallerModal({
  open,
  taller,
  distritos = [],
  onClose,
  onSaved,
}) {
  const [distritoId, setDistritoId] = useState("");
  const [nombre, setNombre] = useState("");
  const [ruc, setRuc] = useState("");
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [contacto, setContacto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && taller) {
      setDistritoId(String(taller.distritoId || ""));
      setNombre(taller.nombre || "");
      setRuc(taller.ruc || "");
      setDireccion(taller.direccion || "");
      setTelefono(taller.telefono || "");
      setEmail(taller.email || "");
      setContacto(taller.contacto || "");
      setError("");
    }
  }, [open, taller]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!taller) return;
    if (!distritoId) {
      setError("El distrito es obligatorio");
      return;
    }
    if (!nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await ApiService.put("/SiniestroTaller/Editar", {
        tallerId: taller.tallerId,
        nombre: nombre.trim(),
        distritoId: Number(distritoId),
        ruc: ruc.trim() || null,
        direccion: direccion.trim() || null,
        telefono: telefono.trim() || null,
        email: email.trim() || null,
        contacto: contacto.trim() || null,
      });
      onSaved?.();
    } catch (err) {
      setError(err?.response?.data?.message || "Error al actualizar el taller");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  if (!open || !taller) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-lg relative">
        <button className="absolute top-3 right-3" onClick={handleClose}>
          <XMarkIcon className="w-6 h-6 text-gray-400 hover:text-gray-600" />
        </button>
        <h2 className="text-xl font-bold mb-4">Editar taller</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Distrito</label>
            <select
              className="form-select w-full"
              value={distritoId}
              onChange={(e) => setDistritoId(e.target.value)}
            >
              <option value="">Selecciona un distrito</option>
              {distritos.map((distrito) => (
                <option key={distrito.distritoId} value={distrito.distritoId}>
                  {distrito.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              className="form-input w-full"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">RUC</label>
              <input
                type="text"
                className="form-input w-full"
                value={ruc}
                onChange={(e) => setRuc(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input
                type="text"
                className="form-input w-full"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Dirección</label>
            <input
              type="text"
              className="form-input w-full"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="form-input w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contacto</label>
              <input
                type="text"
                className="form-input w-full"
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
              />
            </div>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
