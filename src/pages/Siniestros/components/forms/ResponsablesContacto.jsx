// components/siniestro/ResponsablesContacto.jsx

export default function ResponsablesContacto({
  form,
  onChange,
  ejecutivosComercialesLoading,
  ejecutivosComercialesOptions,
}) {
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
                    className="form-input mt-1 w-full" placeholder="Ingrese el nombre del asegurado" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Contacto Asegurado
                </label>
                <input type="text" name="ContactoAseguradoRyC" value={form.ContactoAseguradoRyC} onChange={onChange}
                    className="form-input mt-1 w-full" placeholder="Ingrese el número de contacto" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Email
                </label>
                <input type="text" name="emailRyC" value={form.emailRyC} onChange={onChange}
                    className="form-input mt-1 w-full" placeholder="Ingrese email" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600">
                    Ejecutivo comercial
                </label>
                <select name="ejecutivoId" value={form.ejecutivoId} onChange={onChange}
                    className="form-select mt-1 w-full" disabled={ejecutivosComercialesLoading && !ejecutivosComercialesOptions.length} >
                    <option value="">
                    {ejecutivosComercialesLoading ? "Cargando ejecutivos..." : "Seleccione un ejecutivo comercial"}
                    </option>
                    {ejecutivosComercialesOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.nombre}
                    </option>
                    ))}
                </select>
            </div>
        </div>
    </section>
  );
}