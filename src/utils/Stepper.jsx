// PasoStepper.jsx
export default function PasoStepper({ pasoActual = 0 }) {
  const pasos = ["CLIENTE", "PÓLIZA", "COMISIÓN", "PRIMAS", "CUPONES", "FINAL"];
  return (
    <div className="w-full flex bg-white rounded-xl shadow-md border mb-8 overflow-hidden">
      {pasos.map((label, idx) => {
        const isActive = pasoActual === idx;
        const isCompleted = idx < pasoActual;
        return (
          <div
            key={label}
            className={`relative flex-1 flex items-center justify-center py-4 px-2 transition-all
              ${
                isActive
                  ? "bg-white border-b-4 border-cyan-600 z-10"
                  : "bg-gray-50"
              }
            `}
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all
                  ${
                    isCompleted
                      ? "bg-green-500 text-white"
                      : isActive
                      ? "border-2 border-cyan-600 text-cyan-600 bg-white"
                      : "border border-gray-300 text-gray-400 bg-white"
                  }
                `}
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  (idx + 1).toString().padStart(2, "0")
                )}
              </div>
              <span
                className={`text-base font-semibold whitespace-nowrap
                  ${
                    isCompleted
                      ? "text-green-600"
                      : isActive
                      ? "text-cyan-700"
                      : "text-gray-500"
                  }
                `}
              >
                {label}
              </span>
            </div>
            {/* Flecha divisora */}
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
