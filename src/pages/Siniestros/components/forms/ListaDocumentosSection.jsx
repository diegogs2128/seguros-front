import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function ListaDocumentosSection({ items, draft, onDraftChange, onAdd, onEdit, errors = {} }) {
  const erroresFila = (index) => [
    errors[`listaDocumento.${index}.documento`],
    errors[`listaDocumento.${index}.fechaEnvio`],
  ].filter(Boolean);

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Lista de documentos
      </h3>
      <div className="rounded-xl border border-slate-200 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-base font-semibold text-slate-700">Documentos de control</h4>
          <button type="button" onClick={onAdd} className="rounded-lg bg-[#1e8b9c] px-3 py-1 text-sm font-semibold text-white">
            Agregar
          </button>
        </div>
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input type="text" className="form-input w-full" placeholder="Documento" value={draft.documento} onChange={(e) => onDraftChange({ ...draft, documento: e.target.value })} />
          <input type="date" className="form-input w-full" value={draft.fechaRecepcion} onChange={(e) => onDraftChange({ ...draft, fechaRecepcion: e.target.value })} />
          <input type="date" className="form-input w-full" value={draft.fechaEnvio} onChange={(e) => onDraftChange({ ...draft, fechaEnvio: e.target.value })} />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Documento</th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Fecha de recepción</th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Fecha de envío a la aseguradora</th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-sm text-slate-500">Sin documentos registrados.</td>
                </tr>
              ) : (
                items.map((item, index) => {
                  const fallas = erroresFila(index);
                  return (
                    <tr
                      key={`${item.documento}-${index}`}
                      data-field={`listaDocumento.${index}.documento`}
                      className={fallas.length ? "bg-rose-50" : undefined}
                    >
                      <td className="px-3 py-2 text-sm">
                        {item.documento}
                        {fallas.map((mensaje) => (
                          <p key={mensaje} role="alert" className="mt-1 flex items-start gap-1 text-xs font-medium text-rose-600">
                            <ExclamationTriangleIcon className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{mensaje}</span>
                          </p>
                        ))}
                      </td>
                      <td className="px-3 py-2 text-sm">{item.fechaRecepcion || "-"}</td>
                      <td className="px-3 py-2 text-sm">{item.fechaEnvio || "-"}</td>
                      <td className="px-3 py-2 text-sm">
                        <button type="button" className="text-[#1e8b9c] underline" onClick={() => onEdit(index)}>
                          Editar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
