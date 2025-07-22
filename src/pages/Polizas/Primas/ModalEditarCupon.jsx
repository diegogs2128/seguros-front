import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";

export default function ModalCupon({
  open,
  cupon,
  onClose,
  onSave,
  modo = "editar",
}) {
  const [form, setForm] = useState({ ...cupon });
  const [estadoPago, setEstadoPago] = useState([]);

  // Cargar datos para editar (estadoPago solo en modo editar)
  useEffect(() => {
    if (cupon && open) {
      setForm({ ...cupon });
      if (modo === "editar") cargarDataInicial();
    } else if (open && modo === "nuevo") {
      setForm({
        numeroCupon: "",
        importe: "",
        fechaEmision: "",
        fechaVencimiento: "",
        orden: "",
      });
      setEstadoPago([]);
    }
  }, [cupon, open, modo]);

  const cargarDataInicial = async () => {
    try {
      const [resCuponEstado] = await Promise.all([
        ApiService.get("/CuponEstado/Obtener"),
      ]);
      setEstadoPago(resCuponEstado.data);
    } catch {
      setEstadoPago([]);
    }
  };

  // Para editar o crear
  const guardarCupon = async (form) => {
    try {
      const data = {
        IdPolizaPrimaCuota: form.idPolizaPrimaCuota ?? 0,
        NumeroCupon: form.numeroCupon ?? 0,
        FechaEmision: form.fechaEmision ?? null,
        FechaVencimiento: form.fechaVencimiento ?? null,
        Orden: form.orden ?? 0,
        Importe: form.importe ?? 0,
        // Solo en editar se mandan estos campos
        IdEstadoPago:
          modo === "editar" ? Number(form.idEstadoPago ?? 0) : undefined,
        FechaPago: modo === "editar" ? form.fechaPago ?? null : undefined,
        Factura: modo === "editar" ? form.factura ?? "" : undefined,
        IdPolizaPrima: form.idPolizaPrima ?? form.IdPolizaPrima ?? null, // para crear
      };

      if (modo === "editar") {
        await ApiService.put("/PolizaPrimaCuota/Editar", data);
      } else {
        await ApiService.post("/PolizaPrimaCuota/Crear", data);
      }
      return true;
    } catch (err) {
      alert("No se pudo guardar el cupón.");
      return false;
    }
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
          {modo === "editar" ? "Editar Cupón" : "Registrar Cupón"}
        </h2>
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await guardarCupon(form);
            if (ok) {
              onSave();
              onClose();
            }
          }}
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Nro. Cupón
            </label>
            <input
              className="form-input w-full"
              value={form.numeroCupon || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, numeroCupon: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Importe
            </label>
            <input
              type="number"
              className="form-input w-full"
              value={form.importe || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, importe: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Fecha Emisión
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaEmision?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaEmision: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Fecha Vencimiento
            </label>
            <input
              type="date"
              className="form-input w-full"
              value={form.fechaVencimiento?.substring?.(0, 10) || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaVencimiento: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Orden
            </label>
            <input
              type="number"
              className="form-input w-full"
              value={form.orden || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, orden: e.target.value }))
              }
              required
            />
          </div>

          {/* SOLO EN MODO EDITAR */}
          {modo === "editar" && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Factura
                </label>
                <input
                  type="text"
                  className="form-input w-full"
                  value={form.factura || ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, factura: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Estado
                </label>
                <select
                  className="form-select w-full"
                  value={form.idEstadoPago || ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, idEstadoPago: e.target.value }))
                  }
                >
                  {estadoPago.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Fecha Pago
                </label>
                <input
                  type="date"
                  className="form-input w-full"
                  value={form.fechaPago?.substring?.(0, 10) || ""}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, fechaPago: e.target.value }))
                  }
                />
              </div>
            </>
          )}
          <div className="col-span-2 flex justify-end gap-3 mt-8">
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
