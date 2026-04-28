export default function BitacoraMovimientosSection({
  movimientos,
  draft,
  onDraftChange,
  onAddMovimiento,
  onRemoveMovimiento,
  error,
  comercialesOptions = [],
  comercialesLoading = false,
}) {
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
          {movimientos.map((mov) => (
            <div key={mov.id} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{mov.gestion}</p>
                  <p className="text-xs text-slate-500">{mov.descripcion || "-"}</p>
                  <p className="text-xs text-slate-400">{mov.fecha}</p>
                </div>
                <button type="button" onClick={() => onRemoveMovimiento(mov.id)} className="text-sm font-semibold text-red-500">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
