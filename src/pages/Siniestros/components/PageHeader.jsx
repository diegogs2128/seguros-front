import { ArrowLeftIcon, XMarkIcon } from "@heroicons/react/24/outline";

export default function PageHeader({
  title,
  subtitle,
  backLabel = "Volver",
  onCancel,  
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        {onCancel && (
          <button
            type="button"
            className="group mb-1 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[#1e8b9c] transition-colors hover:text-[#166b79]"
            onClick={onCancel}
          >
            <ArrowLeftIcon className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            {backLabel}
          </button>
        )}

        {subtitle && (
          <p className="text-sm uppercase tracking-wide text-[#1e8b9c]">
            {subtitle}
          </p>
        )}

        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </h2>
      </div>

      {onCancel && (
        <button
          type="button"
          aria-label="Cerrar"
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          onClick={onCancel}
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}