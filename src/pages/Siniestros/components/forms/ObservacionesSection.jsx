export default function ObservacionesSection({ value, onChange }) {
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
        className="form-textarea mt-1 w-full"
        placeholder="Registre comentarios adicionales sobre el siniestro"
      />
    </section>
  );
}
