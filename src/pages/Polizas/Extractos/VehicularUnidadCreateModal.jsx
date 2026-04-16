import React, { useEffect, useState } from "react";
import AsyncSelect from "react-select/async";
import Swal from "sweetalert2";
import ApiService from "../../../services/api";

const EMPTY_UNIDAD_FORM = {
  placa: "",
  marca: "",
  modelo: "",
  serie: "",
  motor: "",
  anio: "",
  idClase: "",
  idUso: "",
  valor: "",
  idBanco: "",
};

const loadClientesOptions = async (inputValue, callback) => {
  if (!inputValue || inputValue.length < 4) {
    callback([]);
    return;
  }
  try {
    const res = await ApiService.get("/Cliente", {
      page: 1,
      pageSize: 10,
      search: inputValue,
    });
    const options = (res.data || []).map((c) => ({
      value: String(c.clienteId),
      label: `${c.razonSocial} - ${c.numeroDocumento}`,
    }));
    callback(options);
  } catch {
    callback([]);
  }
};

export default function VehicularUnidadCreateModal({
  open,
  polizaId,
  onClose,
  onSaved,
}) {
  const [bancos, setBancos] = useState([]);
  const [usos, setUso] = useState([]);
  const [clases, setClase] = useState([]);
  const [form, setForm] = useState(EMPTY_UNIDAD_FORM);
  const [aseguradoOption, setAseguradoOption] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY_UNIDAD_FORM);
    setAseguradoOption(null);

    const loadCatalogos = async () => {
      try {
        const [{ data: bancosData }, { data: claseData }, { data: usoData }] =
          await Promise.all([
            ApiService.get("/Banco/Obtener"),
            ApiService.get("/Clase/Obtener"),
            ApiService.get("/Uso/Obtener"),
          ]);
        setBancos(bancosData || []);
        setClase(claseData || []);
        setUso(usoData || []);
      } catch {
        setBancos([]);
        setClase([]);
        setUso([]);
      }
    };

    loadCatalogos();
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const required = {
      placa: "Placa",
      marca: "Marca",
      modelo: "Modelo",
      serie: "N° Serie",
      anio: "Año",
      idUso: "Uso",
      idClase: "Clase",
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

    setSubmitting(true);
    try {
      const payload = {
        IdPoliza: polizaId ? Number(polizaId) : null,
        Placa: form.placa?.trim() || null,
        Marca: form.marca?.trim() || null,
        Modelo: form.modelo?.trim() || null,
        NumeroSerie: form.serie?.trim() || null,
        NumeroMotor: form.motor?.trim() || null,
        Anio: form.anio ? Number(form.anio) : null,
        Clase: form.idClase ? Number(form.idClase) : null,
        Uso: form.idUso ? Number(form.idUso) : null,
        Valor: form.valor ? Number(form.valor) : null,
        Endosatario: form.idBanco ? Number(form.idBanco) : null,
        DocumentoAsegurado: aseguradoOption?.value
          ? Number(aseguradoOption.value)
          : null,
      };

      await ApiService.post("/ExtractoVehiculoItem/Crear", payload);
      Swal.fire("Registrado", "Registro creado correctamente.", "success");
      await onSaved?.(payload.Placa || "");
      onClose?.();
    } catch {
      Swal.fire("Error", "No se pudo guardar el registro.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-8 shadow-2xl">
        <button
          type="button"
          className="absolute right-4 top-4 text-2xl text-gray-400 hover:text-gray-700"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h2 className="mb-6 text-xl font-bold text-slate-800">Crear registro</h2>
        <form
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          onSubmit={handleSubmit}
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Placa</label>
            <input name="placa" type="text" className="form-input w-full" value={form.placa} onChange={handleChange} placeholder="Placa" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Marca</label>
            <input name="marca" type="text" className="form-input w-full" value={form.marca} onChange={handleChange} placeholder="Marca" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Modelo</label>
            <input name="modelo" type="text" className="form-input w-full" value={form.modelo} onChange={handleChange} placeholder="Modelo" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">N° Serie</label>
            <input name="serie" type="text" className="form-input w-full" value={form.serie} onChange={handleChange} placeholder="N° Serie" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">N° Motor</label>
            <input name="motor" type="text" className="form-input w-full" value={form.motor} onChange={handleChange} placeholder="N° Motor" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Año</label>
            <input name="anio" type="text" className="form-input w-full" value={form.anio} onChange={handleChange} placeholder="Año" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Clase</label>
            <select name="idClase" className="form-select w-full" value={form.idClase} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {clases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Uso</label>
            <select name="idUso" className="form-select w-full" value={form.idUso} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {usos.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Valor</label>
            <input name="valor" type="number" className="form-input w-full" value={form.valor} onChange={handleChange} placeholder="Valor" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Endosatario</label>
            <select name="idBanco" className="form-select w-full" value={form.idBanco} onChange={handleChange}>
              <option value="">Seleccione...</option>
              {bancos.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-500">Asegurado</label>
            <AsyncSelect
              cacheOptions
              defaultOptions={false}
              loadOptions={loadClientesOptions}
              value={aseguradoOption}
              onChange={(opt) => setAseguradoOption(opt)}
              placeholder="Buscar asegurado..."
              noOptionsMessage={() => "Escribe mínimo 4 caracteres"}
              isClearable
            />
          </div>
          <div className="mt-4 flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn bg-gray-100 text-gray-600 hover:bg-gray-200" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn bg-[#2563eb] text-white hover:bg-[#1d4ed8] disabled:opacity-60" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
