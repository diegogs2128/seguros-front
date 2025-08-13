import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import ApiService from "../../../services/api";
import { formatDate } from "../../../lib/utils";

export default function RenovarPoliza() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poliza, setPoliza] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ inicio: "", fin: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPoliza = async () => {
      try {
        const { data } = await ApiService.get("/Poliza/ObtenerPorId", {
          Id: id,
        });
        setPoliza(data);
        setForm({
          inicio: data.fechaInicioVigencia?.substring(0, 10) || "",
          fin: data.fechaFinVigencia?.substring(0, 10) || "",
        });
      } catch {
        setPoliza(null);
      } finally {
        setLoading(false);
      }
    };
    loadPoliza();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await ApiService.put("/Poliza/Renovar", {
        Id: poliza.id,
        FechaInicioVigencia: form.inicio,
        FechaFinVigencia: form.fin,
      });
      navigate(-1);
    } catch (err) {
      setError(err.response?.data?.message || "Error al renovar");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg w-full max-w-none">
        Cargando...
      </div>
    );
  }

  if (!poliza) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-lg w-full max-w-none">
        <div className="text-red-600 font-bold mb-4">
          No se encontró la póliza.
        </div>
        <button
          onClick={() => navigate(-1)}
          className="bg-slate-100 rounded p-2 flex items-center gap-2">
          <ArrowLeftIcon className="w-5 h-5" /> Volver
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg w-full max-w-none">
      <div className="flex items-center gap-4 mb-6">
        <button
          className="bg-slate-100 rounded-full p-2 hover:bg-slate-200 transition"
          onClick={() => navigate(-1)}>
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">
          Renovar póliza #{poliza.numero}
        </h2>
      </div>

      <p className="text-slate-700 mb-6">
        Vigente del {formatDate(poliza.fechaInicioVigencia)} al{" "}
        {formatDate(poliza.fechaFinVigencia)}.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            className="block text-sm font-medium text-slate-700 mb-1"
            htmlFor="inicio">
            Nuevo inicio de vigencia
          </label>
          <input
            id="inicio"
            name="inicio"
            type="date"
            value={form.inicio}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <div>
          <label
            className="block text-sm font-medium text-slate-700 mb-1"
            htmlFor="fin">
            Nuevo fin de vigencia
          </label>
          <input
            id="fin"
            name="fin"
            type="date"
            value={form.fin}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
          {saving ? "Guardando..." : "Actualizar vigencia"}
        </button>
      </form>
    </div>
  );
}
