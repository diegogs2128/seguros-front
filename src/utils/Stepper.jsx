import { CheckIcon } from "@heroicons/react/24/outline";

export default function PasoStepper({ pasoActual, pasos }) {
  return (
    <div className="flex bg-white rounded-xl border overflow-hidden shadow-sm">
      {pasos.map((p, idx) => {
        const isActive = idx === pasoActual;
        const isCompleted = idx < pasoActual;
        return (
          <div
            key={p.label}
            className={`flex items-center justify-center flex-1 py-3 px-2 relative transition-all
              ${
                isActive
                  ? "bg-white border-b-4 border-cyan-600 z-10"
                  : "bg-gray-50"
              }
            `}
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full text-sm font-bold flex items-center justify-center transition-all
                  ${
                    isCompleted
                      ? "bg-cyan-600 text-white"
                      : isActive
                      ? "border border-cyan-600 text-cyan-600 bg-white"
                      : "border border-gray-300 text-gray-400 bg-white"
                  }
                `}
              >
                {isCompleted ? (
                  <CheckIcon className="w-5 h-5" />
                ) : (
                  (idx + 1).toString().padStart(2, "0")
                )}
              </div>
              <span
                className={`text-sm font-medium whitespace-nowrap transition-all
                  ${
                    isCompleted
                      ? "text-cyan-600"
                      : isActive
                      ? "text-cyan-700"
                      : "text-gray-500"
                  }
                `}
              >
                {p.label}
              </span>
            </div>
            {idx < pasos.length - 1 && (
              <div className="absolute right-0 top-0 h-full w-3 z-20">
                <svg
                  className="h-full w-full text-gray-200"
                  viewBox="0 0 10 100"
                  preserveAspectRatio="none"
                >
                  <polygon fill="currentColor" points="0,0 10,50 0,100" />
                </svg>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
