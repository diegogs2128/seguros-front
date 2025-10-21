import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-3xl",
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        className={`bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full ${maxWidth} p-6 relative`}
      >
        <button
          type="button"
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
        {title && (
          <h2 className="text-xl font-semibold mb-4 text-slate-800 dark:text-gray-100">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
