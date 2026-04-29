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

export function InformacionGeneralEdit({ form, onChange, estados }) {
  return (
    <Section title="Informacion general">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Field label="Numero siniestro compania" name="nroSiniestroCompania" form={form} onChange={onChange} />
        <Field label="Numero declaracion" name="numeroDeclaracion" form={form} onChange={onChange} />
        <Field label="Contratante" name="contratanteNombre" form={form} onChange={onChange} />
        <Field label="Nro. sec" name="nroSec" form={form} onChange={onChange} />
        <Field label="Ejecutivo" name="ejecutivoId" form={form} onChange={onChange} />
        <Field label="Ramo" name="ramo" form={form} onChange={onChange} />
        <Field label="Ejecutivo compania" name="ejecutivoCia" form={form} onChange={onChange} />
        <Field label="Placa" name="vehiculoPlaca" form={form} onChange={onChange} />
        <SelectField
          label="Estado"
          name="estadoSiniestroId"
          form={form}
          onChange={onChange}
          options={estados}
          getValue={idValue("estadoSiniestroId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "label", "Nombre")}
        />
      </div>
    </Section>
  );
}

export function FechasContactoEdit({ form, onChange }) {
  return (
    <Section title="Fechas y contacto">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Field label="Emision" name="emision" form={form} onChange={onChange} type="date" />
        <Field label="Declara broker" name="declaraBrokerFecha" form={form} onChange={onChange} type="date" />
        <Field label="Fecha reporte" name="fechaReporte" form={form} onChange={onChange} type="date" />
        <Field label="Hora reporte" name="horaReporte" form={form} onChange={onChange} type="time" />
        <Field label="Fecha siniestro" name="fechaSiniestro" form={form} onChange={onChange} type="date" />
        <Field label="Hora siniestro" name="horaSiniestro" form={form} onChange={onChange} type="time" />
        <Field label="Email de contacto" name="emailContacto" form={form} onChange={onChange} type="email" />
        <Field label="Contacto declarante" name="contactoDeclarante" form={form} onChange={onChange} />
        <Field label="Telefono" name="telefono" form={form} onChange={onChange} />
        <Field label="Celular 1" name="celular1" form={form} onChange={onChange} />
        <Field label="Celular 2" name="celular2" form={form} onChange={onChange} />
      </div>
    </Section>
  );
}

export function DatosEventoEdit({
  form,
  onChange,
  causales,
  comisarias,
  situaciones,
  alcoholemias,
}) {
  return (
    <Section title="Datos del evento">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Field label="Localidad" name="localidad" form={form} onChange={onChange} />
        <Field label="Lugar del siniestro" name="lugarSiniestro" form={form} onChange={onChange} />
        <Field label="Placa" name="vehiculoPlacaDetalleSiniestro" form={form} onChange={onChange} />
        <SelectField
          label="Causal"
          name="causalId"
          form={form}
          onChange={onChange}
          options={causales}
          getValue={idValue("causalId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "Nombre")}
        />
        <SelectField
          label="Situacion"
          name="situacionEventoId"
          form={form}
          onChange={onChange}
          options={situaciones}
          getValue={idValue("situacionEventoId", "situacionId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "Nombre")}
        />
        <SelectField
          label="Comisaria"
          name="comisariaId"
          form={form}
          onChange={onChange}
          options={comisarias}
          getValue={idValue("comisariaId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "Nombre")}
        />
        <Field label="Numero denuncia" name="nroDenuncia" form={form} onChange={onChange} />
        <SelectField
          label="Tipo denuncia"
          name="tipoDenuncia"
          form={form}
          onChange={onChange}
          options={[
            { id: "corresponde", label: "Corresponde" },
            { id: "exoneracion", label: "Exoneracion" },
            { id: "no_realizada", label: "No se realizo" },
          ]}
          getValue={(item) => item.id}
          getLabel={(item) => item.label}
        />
        <Field label="Fecha denuncia" name="fechaDenuncia" form={form} onChange={onChange} type="date" />
        <SelectField
          label="Alcoholemia"
          name="alcoholemiaId"
          form={form}
          onChange={onChange}
          options={alcoholemias}
          getValue={idValue("alcoholemiaId", "id", "Id", "codigo")}
          getLabel={labelValue("nombre", "descripcion", "Nombre")}
        />
        <Field label="Cantidad alcohol" name="cantidadAlcoholemia" form={form} onChange={onChange} type="number" step="0.01" />
        <Field label="Terceros" name="tercerosDetalleSiniestro" form={form} onChange={onChange} />
        <Field label="Gravedad" name="gravedadDetalleSiniestro" form={form} onChange={onChange} />
        <SelectField
          label="Comentario denuncia"
          name="comentarioDenuncia"
          form={form}
          onChange={onChange}
          options={[
            { id: "dentro_4_horas", label: "Dentro de las primeras 4 horas" },
            { id: "posterior_4_horas", label: "Posterior a las 4 horas" },
          ]}
          getValue={(item) => item.id}
          getLabel={(item) => item.label}
        />
        <TextAreaField label="Detalle de la perdida" name="detallePerdida" form={form} onChange={onChange} className="md:col-span-3" />
      </div>
    </Section>
  );
}

export function ObservacionesEdit({ form, onChange }) {
  return (
    <Section title="Observaciones">
      <TextAreaField
        label="Notas adicionales"
        name="observaciones"
        form={form}
        onChange={onChange}
        rows={4}
      />
    </Section>
  );
}
