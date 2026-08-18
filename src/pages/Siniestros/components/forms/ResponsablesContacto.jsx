// components/siniestro/ResponsablesContacto.jsx
import { FieldError, fieldAria, fieldClass } from "./FieldFeedback";

export default function ResponsablesContacto({
  form,
  onChange,
  ejecutivosComercialesLoading,
  ejecutivosComercialesOptions,
  errors = {},
}) {
  const inputClass = (name) => fieldClass(errors, name, "form-input mt-1 w-full");

  return (
    <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
            Responsables y contacto
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Asegurado
                </label>
                <input type="text" name="personaDeclarante" value={form.personaDeclarante} onChange={onChange}
                    className={inputClass("personaDeclarante")} placeholder="Ingrese el nombre del asegurado"
                    {...fieldAria(errors, "personaDeclarante")} />
                <FieldError errors={errors} name="personaDeclarante" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Contacto Asegurado
                </label>
                <input type="text" name="ContactoAseguradoRyC" value={form.ContactoAseguradoRyC} onChange={onChange}
                    className={inputClass("ContactoAseguradoRyC")} placeholder="Ingrese el número de contacto"
                    {...fieldAria(errors, "ContactoAseguradoRyC")} />
                <FieldError errors={errors} name="ContactoAseguradoRyC" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Email
                </label>
                <input type="text" name="emailRyC" value={form.emailRyC} onChange={onChange}
                    className={inputClass("emailRyC")} placeholder="Ingrese email"
                    {...fieldAria(errors, "emailRyC")} />
                <FieldError errors={errors} name="emailRyC" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Ejecutivo comercial
                </label>
                <select name="ejecutivoId" value={form.ejecutivoId} onChange={onChange}
                    className={fieldClass(errors, "ejecutivoId", "form-select mt-1 w-full")}
                    disabled={ejecutivosComercialesLoading && !ejecutivosComercialesOptions.length}
                    {...fieldAria(errors, "ejecutivoId")} >
                    <option value="">
                    {ejecutivosComercialesLoading ? "Cargando ejecutivos..." : "Seleccione un ejecutivo comercial"}
                    </option>
                    {ejecutivosComercialesOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.nombre}
                    </option>
                    ))}
                </select>
                <FieldError errors={errors} name="ejecutivoId" />
            </div>
        </div>
    </section>
  );
}
