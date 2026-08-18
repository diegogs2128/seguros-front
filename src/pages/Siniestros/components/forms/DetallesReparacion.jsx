import { PlusIcon } from "@heroicons/react/24/outline";
import { FieldError, fieldAria, fieldClass } from "./FieldFeedback";

export default function DetallesReparacion({
  isTransportes,
  form,
  handleChange,
  talleresLoading,
  tallerOptions,
  setCreateTallerModalOpen,
  errors = {},
}) {
  if (isTransportes) return null;

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Detalles de la reparación
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {/* Taller */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="block text-sm font-medium text-slate-600">
              Taller
            </label>
            <button
              type="button"
              onClick={() => setCreateTallerModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] hover:text-[#176d7a]"
            >
              <PlusIcon className="h-4 w-4" />
              Nuevo taller
            </button>
          </div>

          <select
            name="tallerId"
            value={form.tallerId}
            onChange={handleChange}
            className={fieldClass(errors, "tallerId", "form-select mt-1 w-full")}
            disabled={talleresLoading && !tallerOptions.length}
            {...fieldAria(errors, "tallerId")}
          >
            <option value="">
              {talleresLoading
                ? "Cargando talleres..."
                : "Seleccione un taller"}
            </option>
            {tallerOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.nombre}
              </option>
            ))}
          </select>
          <FieldError errors={errors} name="tallerId" />
        </div>

        {/* Inputs simples */}
        <Input label="Asesor" name="asesorReparacion" form={form} handleChange={handleChange} errors={errors} />
        <Input label="Contacto" name="contactoReparacion" form={form} handleChange={handleChange} errors={errors} />
        <Input label="Email Asesor" name="emailAsesorReparacion" form={form} handleChange={handleChange} errors={errors} />

        {/* Monto aprobado */}
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Monto aprobado
          </label>
          <div className="mt-1 flex rounded-md shadow-sm">
            <select
              name="monedaMontoAprobado"
              value={form.monedaMontoAprobado || "S/."}
              onChange={handleChange}
              className="rounded-l-md bg-slate-50 py-2 pl-3 pr-8 text-sm"
            >
              <option value="S/.">S/.</option>
              <option value="$">$</option>
            </select>

            <input
              type="number"
              step="0.01"
              name="montoAprobado"
              value={form.montoAprobado || ""}
              onChange={handleChange}
              className={fieldClass(errors, "montoAprobado", "w-full rounded-r-md border-slate-300")}
              placeholder="0.00"
              {...fieldAria(errors, "montoAprobado")}
            />
          </div>
          <FieldError errors={errors} name="montoAprobado" />
        </div>

        {/* Deducible aplicado */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">
            Deducible aplicado
          </label>

          <div className={fieldClass(errors, "deducibleDescripcion", "flex rounded-md border border-slate-300")}>
            <select
              name="monedaDeducibleAplicado"
              value={form.monedaDeducibleAplicado || "S/."}
              onChange={handleChange}
              className="rounded-l-md bg-slate-50 py-2 pl-3 pr-8 text-sm"
            >
              <option value="S/.">S/.</option>
              <option value="$">$</option>
            </select>

            <input
              type="text"
              name="deducibleDescripcion"
              value={form.deducibleDescripcion || ""}
              onChange={handleChange}
              className="w-full rounded-r-md px-3"
              placeholder="0.00 o descripción"
              {...fieldAria(errors, "deducibleDescripcion")}
            />
          </div>
          <FieldError errors={errors} name="deducibleDescripcion" />
        </div>

        {/* Otros campos */}
        <Input
          label="Monto de deducible"
          name="deducibleMonto"
          type="number"
          form={form}
          handleChange={handleChange}
          errors={errors}
        />

        <Input
          label="Fecha de salida de la unidad"
          name="fechaSalidaUnidad"
          type="date"
          form={form}
          handleChange={handleChange}
          errors={errors}
        />

        {/* Observaciones */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Observaciones
          </label>
          <textarea
            rows={3}
            name="observacionesReparacion"
            value={form.observacionesReparacion || ""}
            onChange={handleChange}
            className={fieldClass(errors, "observacionesReparacion", "form-textarea mt-1 w-full")}
            {...fieldAria(errors, "observacionesReparacion")}
          />
          <FieldError errors={errors} name="observacionesReparacion" />
        </div>
      </div>
    </section>
  );
}


/* Subcomponente reutilizable */
function Input({ label, name, form, handleChange, type = "text", errors = {} }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-600">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={form[name] || ""}
        onChange={handleChange}
        className={fieldClass(errors, name, "form-input mt-1 w-full")}
        {...fieldAria(errors, name)}
      />
      <FieldError errors={errors} name={name} />
    </div>
  );
}
