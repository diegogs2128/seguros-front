import { ArrowUpTrayIcon, PaperClipIcon, TrashIcon } from "@heroicons/react/24/outline";

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function DocumentosSiniestroSection({ documentos, onAdd, onRemove }) {
  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Documentos del siniestro
      </h3>
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-600">Documentos</p>
            <p className="text-xs text-slate-500">
              Adjunte documentos relevantes en formato PDF, JPG o PNG.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {documentos.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No se han cargado documentos para este siniestro.
                </p>
              ) : (
                documentos.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#1e8b9c]/10 p-2 text-[#1e8b9c]">
                        <PaperClipIcon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{doc.name}</p>
                        <p className="text-xs text-slate-400">{formatFileSize(doc.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(doc.id)}
                      className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-500"
                      title="Eliminar documento"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="w-full max-w-xs">
            <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-[#1e8b9c] bg-white px-4 py-6 text-[#1e8b9c] shadow-sm transition hover:bg-[#1e8b9c] hover:text-white">
              <ArrowUpTrayIcon className="h-6 w-6" />
              <span className="text-sm font-semibold">Seleccionar archivos</span>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(event) => {
                  const files = Array.from(event.target.files || []);
                  onAdd(files);
                  event.target.value = "";
                }}
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </label>
            <p className="mt-2 text-xs text-slate-400">
              Tamaño máximo sugerido: 10 MB por archivo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
