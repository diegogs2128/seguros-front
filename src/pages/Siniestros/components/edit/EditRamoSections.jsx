import { Field, Section, SelectField, TextAreaField } from "./EditFields";

const idValue = (...keys) => (item) => {
  for (const key of keys) {
    if (item?.[key] != null) return String(item[key]);
  }
  return "";
};

const labelValue = (...keys) => (item) => {
  for (const key of keys) {
    if (item?.[key] != null) return String(item[key]);
  }
  return "";
};

export function TransportesEditSection({ form, onChange, estados }) {
  return (
    <>
      <Section title="Datos de reporte">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Fecha aviso corredor" name="fechaAvisoCorredor" form={form} onChange={onChange} type="date" />
          <Field label="Fecha aviso aseguradora" name="fechaAvisoAseguradora" form={form} onChange={onChange} type="date" />
          <SelectField
            label="Comentario aviso"
            name="comentarioAviso"
            form={form}
            onChange={onChange}
            options={[
              { id: "dentro_4_horas", label: "Dentro de las primeras 4 horas" },
              { id: "posterior_4_horas", label: "Posterior a las 4 horas" },
            ]}
            getValue={(item) => item.id}
            getLabel={(item) => item.label}
          />
        </div>
      </Section>

      <Section title="Ajustador">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="Nombre ajustador" name="ajustadorNombre" form={form} onChange={onChange} />
          <Field label="Email ajustador" name="ajustadorEmail" form={form} onChange={onChange} type="email" />
          <Field label="Telefono ajustador" name="ajustadorTelefono" form={form} onChange={onChange} />
          <Field label="Doc. completa sin ajustador" name="fechaDocCompletaSinAjustador" form={form} onChange={onChange} type="date" />
          <Field label="Doc. completa con ajustador" name="fechaDocCompletaConAjustador" form={form} onChange={onChange} type="date" />
        </div>
      </Section>

      <EstadoTramiteEdit form={form} onChange={onChange} estados={estados} />
    </>
  );
}

export function VehicularEditSection({ form, onChange, talleres, estados }) {
  return (
    <>
      <Section title="Detalles de la reparacion">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SelectField
            label="Taller"
            name="tallerId"
            form={form}
            onChange={onChange}
            options={talleres}
            getValue={idValue("tallerId", "id", "Id", "codigo")}
            getLabel={labelValue("nombre", "razonSocial", "descripcion", "Nombre")}
          />
          <Field label="Asesor" name="asesorReparacion" form={form} onChange={onChange} />
          <Field label="Contacto" name="contactoReparacion" form={form} onChange={onChange} />
          <Field label="Email asesor" name="emailAsesorReparacion" form={form} onChange={onChange} type="email" />
          <Field label="Monto aprobado" name="montoAprobado" form={form} onChange={onChange} type="number" step="0.01" />
          <Field label="Deducible monto" name="deducibleMonto" form={form} onChange={onChange} type="number" step="0.01" />
          <Field label="Deducible aplicado" name="deducibleDescripcion" form={form} onChange={onChange} />
          <Field label="Fecha salida unidad" name="fechaSalidaUnidad" form={form} onChange={onChange} type="date" />
          <TextAreaField
            label="Observaciones reparacion"
            name="observacionesReparacion"
            form={form}
            onChange={onChange}
            className="md:col-span-3"
          />
        </div>
      </Section>

      <EstadoTramiteEdit form={form} onChange={onChange} estados={estados} />
    </>
  );
}

function EstadoTramiteEdit({ form, onChange, estados }) {
  return (
    <Section title="Estado del siniestro">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SelectField
          label="Estado"
          name="estadoSiniestroId"
          form={form}
          onChange={onChange}
          options={estados}
          getValue={idValue("estadoSiniestroId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "label", "Nombre")}
        />
        <Field label="Fecha" name="fechaDatosTramite" form={form} onChange={onChange} type="date" />
        <Field label="Importe siniestro" name="importeSiniestro" form={form} onChange={onChange} type="number" step="0.01" />
        <Field label="Deducible aplicado" name="deducibleDescripcion" form={form} onChange={onChange} />
        <Field label="Beneficiario" name="beneficiario" form={form} onChange={onChange} />
        <Field label="Fecha pago indemnizacion" name="fechaPagoIndemnizacion" form={form} onChange={onChange} type="date" />
      </div>
    </Section>
  );
}
