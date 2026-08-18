import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function BitacoraMovimientosSection({
  movimientos,
  draft,
  onDraftChange,
  onAddMovimiento,
  onRemoveMovimiento,
  error,
  comercialesOptions = [],
  comercialesLoading = false,
  errors = {},
}) {
  const erroresFila = (index) =>
    Object.entries(errors)
      .filter(([clave]) => clave.startsWith(`movimiento.${index}.`))
      .map(([, mensaje]) => mensaje);

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Bitácora de movimientos
      </h3>
      <div className="rounded-xl border border-slate-200 p-4">
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-slate-600">Gestión</label>
            <input type="text" value={draft.gestion} onChange={(e) => onDraftChange({ ...draft, gestion: e.target.value })} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Descripción</label>
            <input type="text" value={draft.descripcion} onChange={(e) => onDraftChange({ ...draft, descripcion: e.target.value })} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Comercial siniestro</label>
            <select value={draft.comercialSiniestroId} onChange={(e) => onDraftChange({ ...draft, comercialSiniestroId: e.target.value })} className="form-select mt-1 w-full" disabled={comercialesLoading && !comercialesOptions.length}>
              <option value="">{comercialesLoading ? "Cargando comerciales..." : "Seleccione una opción"}</option>
              {comercialesOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Próximo paso</label>
            <input type="date" value={draft.proximoPaso} onChange={(e) => onDraftChange({ ...draft, proximoPaso: e.target.value })} className="form-input mt-1 w-full" />
          </div>
        </div>
        {error && <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div className="mb-4 flex justify-end">
          <button type="button" onClick={onAddMovimiento} className="rounded-lg bg-[#1e8b9c] px-3 py-2 text-sm font-semibold text-white">
            Agregar movimiento
          </button>
        </div>
        <div className="space-y-3">
          {movimientos.map((mov, index) => {
            const fallas = erroresFila(index);
            return (
              <div
                key={mov.id}
                data-field={`movimiento.${index}.gestion`}
                className={`rounded-lg border bg-white p-3 ${
                  fallas.length ? "border-rose-300 ring-1 ring-rose-200" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{mov.gestion}</p>
                    <p className="text-xs text-slate-500">{mov.descripcion || "-"}</p>
                    <p className="text-xs text-slate-400">
                      {mov.fecha}
                      {mov.comercialSiniestroNombre ? ` · ${mov.comercialSiniestroNombre}` : ""}
                      {mov.proximoPaso ? ` · próximo paso: ${mov.proximoPaso}` : ""}
                    </p>
                  </div>
                  <button type="button" onClick={() => onRemoveMovimiento(mov.id)} className="text-sm font-semibold text-red-500">
                    Eliminar
                  </button>
                </div>
                {fallas.map((mensaje) => (
                  <p key={mensaje} role="alert" className="mt-2 flex items-start gap-1 text-xs font-medium text-rose-600">
                    <ExclamationTriangleIcon className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{mensaje}</span>
                  </p>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
