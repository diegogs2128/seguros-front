export const Section = ({ title, children }) => (
  <section className="rounded-xl border border-slate-200 p-4">
    <h3 className="mb-4 text-lg font-semibold text-slate-800">{title}</h3>
    {children}
  </section>
);

export const Field = ({
  label,
  name,
  form,
  onChange,
  type = "text",
  step,
  className = "",
}) => (
  <div className={className}>
    <label className="text-sm font-medium text-slate-600">{label}</label>
    <input
      type={type}
      step={step}
      name={name}
      value={form?.[name] || ""}
      onChange={onChange}
      className="form-input mt-1 w-full"
    />
  </div>
);

export const SelectField = ({
  label,
  name,
  form,
  onChange,
  options = [],
  getValue,
  getLabel,
  className = "",
}) => (
  <div className={className}>
    <label className="text-sm font-medium text-slate-600">{label}</label>
    <select
      name={name}
      value={form?.[name] || ""}
      onChange={onChange}
      className="form-select mt-1 w-full"
    >
      <option value="">Seleccione</option>
      {options.map((option) => {
        const value = getValue(option);
        if (value == null || value === "") return null;
        return (
          <option key={value} value={value}>
            {getLabel(option) || value}
          </option>
        );
      })}
    </select>
  </div>
);

export const TextAreaField = ({
  label,
  name,
  form,
  onChange,
  rows = 3,
  className = "",
}) => (
  <div className={className}>
    <label className="text-sm font-medium text-slate-600">{label}</label>
    <textarea
      name={name}
      value={form?.[name] || ""}
      onChange={onChange}
      rows={rows}
      className="form-textarea mt-1 w-full"
    />
  </div>
);
