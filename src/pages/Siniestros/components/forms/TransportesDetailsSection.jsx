import SiniestroCoreDetailsSection from "./SiniestroDetalles";

const comentarioOptions = [
  { value: "", label: "Seleccione una opción" },
  { value: "dentro_4_horas", label: "Dentro de las primeras 4 horas" },
  { value: "posterior_4_horas", label: "Posterior a las 4 horas" },
];

const Field = ({ label, name, form, onChange, type = "text", required = false }) => (
  <div>
    <label className="block text-sm font-medium text-slate-600">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <input
      type={type}
      name={name}
      value={form[name] || ""}
      onChange={onChange}
      className="form-input mt-1 w-full"
    />
  </div>
);

const Section = ({ title, children }) => (
  <section>
    <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
      {title}
    </h3>
    {children}
  </section>
);

export function TransporteReporteSection({ form, handleChange }) {
  return (
    <Section title="Datos de reporte">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Persona declarante" name="personaDeclarante" form={form} onChange={handleChange} />
        <Field label="Contacto" name="contactoDeclarante" form={form} onChange={handleChange} />
        <Field label="Correo" name="emailContacto" form={form} onChange={handleChange} type="email" />
        <Field label="Fecha aviso al corredor de seguros" name="fechaAvisoCorredor" form={form} onChange={handleChange} type="date" />
        <Field label="Fecha aviso a la empresa de seguros" name="fechaAvisoAseguradora" form={form} onChange={handleChange} type="date" />
        <Field label="Fecha de reporte" name="fechaReporte" form={form} onChange={handleChange} type="date" />
        <Field label="Hora de reporte" name="horaReporte" form={form} onChange={handleChange} type="time" />
        <Field label="Fecha de siniestro" name="fechaSiniestro" form={form} onChange={handleChange} type="date" required />
        <Field label="Hora de siniestro" name="horaSiniestro" form={form} onChange={handleChange} type="time" required />
        <div>
          <label className="block text-sm font-medium text-slate-600">Comentario</label>
          <select
            name="comentarioAviso"
            value={form.comentarioAviso || ""}
            onChange={handleChange}
            className="form-select mt-1 w-full"
          >
            {comentarioOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Section>
  );
}

export function TransporteAjustadorSection({ form, handleChange }) {
  return (
    <Section title="Ajustador">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Nombre del ajustador" name="ajustadorNombre" form={form} onChange={handleChange} />
        <Field label="Email ajustador" name="ajustadorEmail" form={form} onChange={handleChange} type="email" />
        <Field label="Teléfono ajustador" name="ajustadorTelefono" form={form} onChange={handleChange} />
        <Field label="Fecha con doc. completa sin ajustador" name="fechaDocCompletaSinAjustador" form={form} onChange={handleChange} type="date" />
        <Field label="Fecha con doc. completa con ajustador" name="fechaDocCompletaConAjustador" form={form} onChange={handleChange} type="date" />
      </div>
    </Section>
  );
}

export function TransporteTramiteSection({
  form,
  handleChange,
  estadoOptionsNormalized,
  estadosLoading,
}) {
  return (
    <Section title="Datos del trámite">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">Estado del siniestro</label>
          <select
            name="estadoSiniestroId"
            value={form.estadoSiniestroId || ""}
            onChange={handleChange}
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
        <Field label="Fecha" name="fechaDatosTramite" form={form} onChange={handleChange} type="date" required />
        <Field label="Importe del siniestro" name="importeSiniestro" form={form} onChange={handleChange} type="number" />
        <Field label="Deducible aplicado" name="deducibleDescripcion" form={form} onChange={handleChange} />
        <Field label="Beneficiario" name="beneficiario" form={form} onChange={handleChange} />
        <Field label="Fecha de pago de indemnización" name="fechaPagoIndemnizacion" form={form} onChange={handleChange} type="date" />
      </div>
    </Section>
  );
}

export default function TransportesDetailsSection(props) {
  const {
    form,
    handleChange,
    causalOptions,
    causalesLoading,
    alcoholemiaOptions,
    alcoholemiasLoading,
    requiresAlcoholQuantity,
    comisariaOptions,
    comisariasLoading,
    comisariaQuery,
    handleComisariaChange,
    estadoOptionsNormalized,
    estadosLoading,
  } = props;

  return (
    <div className="space-y-8">
      <TransporteReporteSection form={form} handleChange={handleChange} />
      <SiniestroCoreDetailsSection
        form={form}
        handleChange={handleChange}
        causalOptions={causalOptions}
        causalesLoading={causalesLoading}
        alcoholemiaOptions={alcoholemiaOptions}
        alcoholemiasLoading={alcoholemiasLoading}
        requiresAlcoholQuantity={requiresAlcoholQuantity}
        comisariaOptions={comisariaOptions}
        comisariasLoading={comisariasLoading}
        comisariaQuery={comisariaQuery}
        handleComisariaChange={handleComisariaChange}
        showPlaca
      />
      <TransporteAjustadorSection form={form} handleChange={handleChange} />
      <TransporteTramiteSection
        form={form}
        handleChange={handleChange}
        estadoOptionsNormalized={estadoOptionsNormalized}
        estadosLoading={estadosLoading}
      />
    </div>
  );
}
