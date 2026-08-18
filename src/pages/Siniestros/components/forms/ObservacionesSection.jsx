import { FieldError, fieldAria, fieldClass } from "./FieldFeedback";

export default function ObservacionesSection({ value, onChange, errors = {} }) {
  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Observaciones
      </h3>
      <textarea
        name="observaciones"
        value={value}
        onChange={onChange}
        rows={4}
        className={fieldClass(errors, "observaciones", "form-textarea mt-1 w-full")}
        placeholder="Registre comentarios adicionales sobre el siniestro"
        {...fieldAria(errors, "observaciones")}
      />
      <FieldError errors={errors} name="observaciones" />
    </section>
  );
}
