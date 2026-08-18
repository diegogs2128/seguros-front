import { FieldError, fieldAria, fieldClass } from "./FieldFeedback";

export default function EstadoSiniestroSection({
  form,
  handleChange,
  estadosLoading,
  estadoOptionsNormalized,
  errors = {},
}) {
  const inputClass = (name) => fieldClass(errors, name, "form-input mt-1 w-full");

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Estado del siniestro
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">Estado del siniestro</label>
          <select
            name="estadoSiniestroId"
            value={form.estadoSiniestroId}
            onChange={handleChange}
            className={fieldClass(errors, "estadoSiniestroId", "form-select mt-1 w-full")}
            disabled={estadosLoading && !estadoOptionsNormalized.length}
            {...fieldAria(errors, "estadoSiniestroId")}
          >
            <option value="">
              {estadosLoading ? "Cargando estados..." : "Seleccione un estado"}
            </option>
            {estadoOptionsNormalized.map((estado) => (
              <option key={estado.id} value={estado.id}>
                {estado.nombre}
              </option>
            ))}
          </select>
          <FieldError errors={errors} name="estadoSiniestroId" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Fecha</label>
          <input type="date" name="fechaDatosTramite" value={form.fechaDatosTramite || ""} onChange={handleChange} className={inputClass("fechaDatosTramite")} {...fieldAria(errors, "fechaDatosTramite")} />
          <FieldError errors={errors} name="fechaDatosTramite" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Importe del siniestro</label>
          <input type="number" step="0.01" name="importeSiniestro" value={form.importeSiniestro} onChange={handleChange} className={inputClass("importeSiniestro")} {...fieldAria(errors, "importeSiniestro")} />
          <FieldError errors={errors} name="importeSiniestro" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Deducible aplicado</label>
          <input type="text" name="deducibleDescripcion" value={form.deducibleDescripcion} onChange={handleChange} className={inputClass("deducibleDescripcion")} {...fieldAria(errors, "deducibleDescripcion")} />
          <FieldError errors={errors} name="deducibleDescripcion" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Beneficiario</label>
          <input type="text" name="beneficiario" value={form.beneficiario || ""} onChange={handleChange} className={inputClass("beneficiario")} {...fieldAria(errors, "beneficiario")} />
          <FieldError errors={errors} name="beneficiario" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Fecha de pago de indemnización</label>
          <input type="date" name="fechaPagoIndemnizacion" value={form.fechaPagoIndemnizacion || ""} onChange={handleChange} className={inputClass("fechaPagoIndemnizacion")} {...fieldAria(errors, "fechaPagoIndemnizacion")} />
          <FieldError errors={errors} name="fechaPagoIndemnizacion" />
        </div>
      </div>
    </section>
  );
}
