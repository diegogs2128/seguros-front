// components/siniestro/InformacionGeneral.jsx

export default function InformacionGeneral({
  form,
  onChange,
  mode,
  estadosLoading,
  estadoOptionsNormalized,
}) {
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
            className="form-input mt-1 w-full"
            placeholder="Ingrese el número entregado por la compañía"
          />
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
            className="form-input mt-1 w-full"
            placeholder="Ingrese el ejecutivo asignado"
            />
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
            className="form-input mt-1 w-full"
            />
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
            className="form-input mt-1 w-full"
            />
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
            className="form-input mt-1 w-full"
            />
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
            className="form-input mt-1 w-full"
            />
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
            className="form-input mt-1 w-full"
            placeholder="correo@dominio.com"
            />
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
            className="form-input mt-1 w-full"
            placeholder="Ingrese el número de contacto del asegurado"
            />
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
              className="form-select mt-1 w-full"
              disabled={estadosLoading && !estadoOptionsNormalized.length}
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
          </div>
        )}
      </div>
    </section>
  );
}