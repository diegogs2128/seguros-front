// components/siniestro/InformacionGeneral.jsx
import { FieldError, fieldAria, fieldClass } from "./FieldFeedback";

export default function InformacionGeneral({
  form,
  onChange,
  mode,
  estadosLoading,
  estadoOptionsNormalized,
  errors = {},
}) {
  const inputClass = (name) => fieldClass(errors, name, "form-input mt-1 w-full");
  const selectClass = (name) => fieldClass(errors, name, "form-select mt-1 w-full");

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Información general
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Número de siniestro compañía <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nroSiniestroCompania"
            value={form.nroSiniestroCompania}
            onChange={onChange}
            className={inputClass("nroSiniestroCompania")}
            placeholder="Ingrese el número entregado por la compañía"
            {...fieldAria(errors, "nroSiniestroCompania")}
          />
          <FieldError errors={errors} name="nroSiniestroCompania" />
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-600">
            Ejecutivo asignado
            </label>
            <input
            type="text"
            name="ejecutivoCia"
            value={form.ejecutivoCia}
            onChange={onChange}
            className={inputClass("ejecutivoCia")}
            placeholder="Ingrese el ejecutivo asignado"
            {...fieldAria(errors, "ejecutivoCia")}
            />
            <FieldError errors={errors} name="ejecutivoCia" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Fecha del siniestro <span className="text-red-500">*</span>
            </label>
            <input
            type="date"
            name="fechaSiniestro"
            value={form.fechaSiniestro}
            onChange={onChange}
            className={inputClass("fechaSiniestro")}
            {...fieldAria(errors, "fechaSiniestro")}
            />
            <FieldError errors={errors} name="fechaSiniestro" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Hora del siniestro <span className="text-red-500">*</span>
            </label>
            <input
            type="time"
            name="horaSiniestro"
            value={form.horaSiniestro}
            onChange={onChange}
            className={inputClass("horaSiniestro")}
            {...fieldAria(errors, "horaSiniestro")}
            />
            <FieldError errors={errors} name="horaSiniestro" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Fecha de reporte
            </label>
            <input
            type="date"
            name="fechaReporte"
            value={form.fechaReporte}
            onChange={onChange}
            className={inputClass("fechaReporte")}
            {...fieldAria(errors, "fechaReporte")}
            />
            <FieldError errors={errors} name="fechaReporte" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Hora de reporte
            </label>
            <input
            type="time"
            name="horaReporte"
            value={form.horaReporte}
            onChange={onChange}
            className={inputClass("horaReporte")}
            {...fieldAria(errors, "horaReporte")}
            />
            <FieldError errors={errors} name="horaReporte" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Correo
            </label>
            <input
            type="email"
            name="emailContacto"
            value={form.emailContacto}
            onChange={onChange}
            className={inputClass("emailContacto")}
            placeholder="correo@dominio.com"
            {...fieldAria(errors, "emailContacto")}
            />
            <FieldError errors={errors} name="emailContacto" />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600">
            Contacto declarante
            </label>
            <input
            type="text"
            name="contactoDeclarante"
            value={form.contactoDeclarante}
            onChange={onChange}
            className={inputClass("contactoDeclarante")}
            placeholder="Ingrese el número de contacto del asegurado"
            {...fieldAria(errors, "contactoDeclarante")}
            />
            <FieldError errors={errors} name="contactoDeclarante" />
        </div>

        {mode === "edit" && (
          <div>
            <label className="block text-sm font-medium text-slate-600">
              Estado del siniestro
            </label>
            <select
              name="estadoSiniestroId"
              value={form.estadoSiniestroId}
              onChange={onChange}
              className={selectClass("estadoSiniestroId")}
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
        )}
      </div>
    </section>
  );
}
