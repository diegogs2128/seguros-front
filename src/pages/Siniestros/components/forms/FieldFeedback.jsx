import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { descripcionError } from "../../siniestroValidation";

/**
 * Mensaje de error debajo de un campo.
 *
 * `errors` es el mapa plano que produce validarSiniestro() / mapearErroresBackend().
 * `name` es la misma clave que usa ese mapa (para los campos planos coincide con el
 * atributo `name` del input).
 */
export function FieldError({ errors, name }) {
  const mensaje = errors?.[name];
  if (!mensaje) return null;

  return (
    <p
      id={`error-${name}`}
      role="alert"
      className="mt-1 flex items-start gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
    >
      <ExclamationTriangleIcon className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{mensaje}</span>
    </p>
  );
}

/**
 * Agrega el resaltado rojo a la clase del input cuando el campo tiene error.
 * Se usa como className={fieldClass(errors, "localidad", "form-input mt-1 w-full")}
 */
export function fieldClass(errors, name, base) {
  if (!errors?.[name]) return base;
  return `${base} !border-rose-400 !ring-1 !ring-rose-300 focus:!border-rose-500 focus:!ring-rose-400`;
}

/** Atributos de accesibilidad para enlazar el input con su mensaje de error. */
export function fieldAria(errors, name) {
  if (!errors?.[name]) return {};
  return { "aria-invalid": true, "aria-describedby": `error-${name}` };
}

/**
 * Panel que lista todos los errores del formulario agrupados por sección, con un
 * enlace para saltar al campo. Es lo que permite encontrar un error que quedó en
 * el otro paso del wizard o en una pestaña de personas que no está visible.
 */
export function ErrorSummary({ errors, onGoTo, titulo }) {
  const claves = Object.keys(errors || {});
  if (!claves.length) return null;

  const items = claves.map((clave) => ({ clave, mensaje: errors[clave], ...descripcionError(clave) }));

  const grupos = items.reduce((acc, item) => {
    const key = `${item.paso}|${item.seccion}`;
    (acc[key] = acc[key] || []).push(item);
    return acc;
  }, {});

  const encabezado =
    titulo ||
    (claves.length === 1
      ? "Hay 1 campo que corregir antes de guardar"
      : `Hay ${claves.length} campos que corregir antes de guardar`);

  return (
    <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/40 dark:bg-rose-950/30">
      <div className="flex items-start gap-3">
        <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{encabezado}</p>

          <div className="mt-3 space-y-3">
            {Object.entries(grupos).map(([key, grupo]) => {
              const [paso, seccion] = key.split("|");
              return (
                <div key={key}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-500 dark:text-rose-400">
                    Paso {paso} · {seccion}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {grupo.map((item) => (
                      <li key={item.clave} className="text-sm text-rose-700 dark:text-rose-300">
                        <button
                          type="button"
                          onClick={() => onGoTo?.(item)}
                          className="text-left font-medium underline decoration-rose-300 underline-offset-2 transition hover:decoration-rose-600"
                        >
                          {item.label}
                        </button>
                        <span className="text-rose-600 dark:text-rose-400"> — {item.mensaje}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FieldError;
