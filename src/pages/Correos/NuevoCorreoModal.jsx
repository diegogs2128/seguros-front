import { useEffect, useRef, useState } from "react";
import {
  LinkIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PhotoIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const defaultState = {
  to: "",
  cc: "",
  subject: "",
};

export default function NuevoCorreoModal({
  open,
  onClose,
  onSend,
  loading,
  defaultSignature = "",
  initial = null,
  error,
}) {
  const [form, setForm] = useState(defaultState);
  const [attachments, setAttachments] = useState([]);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setForm({
        to: initial?.to || "",
        cc: initial?.cc || "",
        subject: initial?.subject || "",
      });
      setAttachments([]);
      if (editorRef.current) {
        // La firma vive solo aquí: el envío manda el cuerpo tal cual está en el
        // editor, sin volver a agregarla (antes salía duplicada en el correo).
        editorRef.current.innerHTML =
          initial?.body ??
          (defaultSignature ? `<p><br/></p>${defaultSignature}` : "");
      }
    }
  }, [open, initial, defaultSignature]);

  if (!open) return null;

  const applyCommand = (command, value = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  const handleLink = () => {
    const url = window.prompt("Pega el enlace (https://...)");
    if (url) applyCommand("createLink", url);
  };

  const handleImage = () => {
    const url = window.prompt("Pega la URL de la imagen");
    if (url) applyCommand("insertImage", url);
  };

  const handleAttach = (event) => {
    const files = Array.from(event.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
    event.target.value = "";
  };

  const handleRemoveAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const body = editorRef.current?.innerHTML || "";
    onSend({ ...form, body, attachments });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-violet-600">
              Nuevo mensaje
            </p>
            <h2 className="text-lg font-semibold text-gray-900">
              Redactar correo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">
              Para
              <input
                type="text"
                value={form.to}
                onChange={(e) => setForm((prev) => ({ ...prev, to: e.target.value }))}
                placeholder="destino@dominio.com, otro@dominio.com"
                className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                required
              />
            </label>
            <label className="text-sm font-medium text-gray-700">
              CC
              <input
                type="text"
                value={form.cc}
                onChange={(e) => setForm((prev) => ({ ...prev, cc: e.target.value }))}
                placeholder="copia@dominio.com (opcional)"
                className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </label>
            <label className="text-sm font-medium text-gray-700 sm:col-span-2">
              Asunto
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                placeholder="Asunto del correo"
              />
            </label>
          </div>

          <div className="rounded-lg border border-gray-200">
            <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <button
                type="button"
                onClick={() => applyCommand("bold")}
                className="rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <strong>Negrita</strong>
              </button>
              <button
                type="button"
                onClick={() => applyCommand("italic")}
                className="rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <em>Itálica</em>
              </button>
              <button
                type="button"
                onClick={() => applyCommand("insertUnorderedList")}
                className="rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                • Lista
              </button>
              <button
                type="button"
                onClick={handleLink}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <LinkIcon className="h-4 w-4" />
                Enlace
              </button>
              <button
                type="button"
                onClick={handleImage}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <PhotoIcon className="h-4 w-4" />
                Imagen
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <PaperClipIcon className="h-4 w-4" />
                Adjuntar
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleAttach}
              />
            </div>
            <div
              ref={editorRef}
              className="min-h-[200px] bg-white p-3 text-sm text-gray-800 focus:outline-none"
              contentEditable
              suppressContentEditableWarning
              aria-label="Cuerpo del correo"
            />
          </div>

          {attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Adjuntos</p>
              <ul className="flex flex-wrap gap-2">
                {attachments.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700"
                  >
                    <PaperClipIcon className="h-4 w-4 text-violet-600" />
                    <span className="max-w-[180px] truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(index)}
                      className="text-gray-400 transition hover:text-red-500 focus:outline-none"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md border border-transparent bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <PaperAirplaneIcon className={`h-5 w-5 ${loading ? "animate-pulse" : ""}`} />
              {loading ? "Enviando..." : "Enviar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
