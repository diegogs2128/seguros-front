import { useEffect, useMemo, useState } from "react";
import { useMsal } from "@azure/msal-react";
import {
  ArrowPathIcon,
  EnvelopeOpenIcon,
  MagnifyingGlassIcon,
  InboxIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import {
  fetchMessageDetail,
  fetchMessageAttachments,
  fetchUserMessages,
  fetchMailSignature,
  sendMail,
} from "../../services/graphService";
import NuevoCorreoModal from "./NuevoCorreoModal";

const LAST_SYNC_KEY = "correos-last-sync";
const PAGE_SIZE = 10;

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString();
};

const buildSender = (message) => {
  const email = message?.from?.emailAddress?.address;
  const name = message?.from?.emailAddress?.name;
  if (name && email) return `${name} <${email}>`;
  return email || name || "Remitente desconocido";
};

export default function BandejaCorreos() {
  const { instance, accounts } = useMsal();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [signatureError, setSignatureError] = useState("");
  const [onlyNew, setOnlyNew] = useState(false); // mejor desactivado por defecto
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);

  const [lastSync, setLastSync] = useState(
    () => localStorage.getItem(LAST_SYNC_KEY) || ""
  );

  const [sendFeedback, setSendFeedback] = useState("");
  const [sendError, setSendError] = useState("");
  const [signature, setSignature] = useState("");

  const resolvedAccount = useMemo(
    () => instance.getActiveAccount() || accounts[0] || null,
    [accounts, instance]
  );

  const handleFetch = async (pageIndex = page) => {
    if (!resolvedAccount) {
      setError("No se encontró una cuenta activa. Inicia sesión nuevamente.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const useLastSync =
        onlyNew && lastSync && !search.trim(); // solo aplica cuando buscamos “nuevos” sin filtro

      const { messages, total: resultTotal } = await fetchUserMessages(
        instance,
        {
          account: resolvedAccount,
          lastSync: useLastSync ? lastSync : undefined,
          search: search.trim() || undefined,
          top: PAGE_SIZE,
          skip: pageIndex * PAGE_SIZE,
        }
      );

      setEmails(messages);
      setPage(pageIndex);

      // si la API no devuelve total, calculamos algo razonable
      const calculatedTotal =
        typeof resultTotal === "number"
          ? resultTotal
          : pageIndex * PAGE_SIZE + messages.length;

      setTotal(calculatedTotal);

      // solo actualizamos lastSync cuando hay correos
      // y no estamos en modo búsqueda (para que no se “pierda” nada)
      if (!search.trim() && messages.length > 0) {
        const nextSync = new Date().toISOString();
        setLastSync(nextSync);
        localStorage.setItem(LAST_SYNC_KEY, nextSync);
      }
    } catch (fetchError) {
      console.error(fetchError);
      setError(fetchError.message || "No se pudieron cargar los correos.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (message) => {
    if (!message?.id) return;
    setSelectedMessage({
      ...message,
      body: { content: message.bodyPreview },
    });
    setAttachments([]);
    setDetailLoading(true);
    setError("");

    try {
      const detail = await fetchMessageDetail(instance, {
        id: message.id,
        account: resolvedAccount,
      });
      const loadedAttachments = await fetchMessageAttachments(instance, {
        id: message.id,
        account: resolvedAccount,
      });

      const inlineImages = loadedAttachments.filter(
        (attachment) =>
          attachment.isInline &&
          attachment.contentId &&
          attachment.contentBytes &&
          attachment.contentType
      );

      const processedBody = inlineImages.reduce((html, attachment) => {
        const cidReference = `cid:${attachment.contentId}`;
        const dataUrl = `data:${attachment.contentType};base64,${attachment.contentBytes}`;
        return html?.replaceAll(cidReference, dataUrl) ?? html;
      }, detail?.body?.content);

      setAttachments(loadedAttachments);
      setSelectedMessage({
        ...detail,
        body: {
          ...detail.body,
          content: processedBody || detail?.body?.content,
        },
      });
    } catch (detailError) {
      console.error(detailError);
      setError(
        detailError.message || "No se pudo cargar el detalle del correo."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result?.toString() || "";
        const base64 = result.split(",")[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSend = async ({ to, subject, body, attachments }) => {
    if (!resolvedAccount) return;

    setSending(true);
    setSendFeedback("");
    setSendError("");

    const recipients = to
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean);

    if (!recipients.length) {
      setSendError("Debes indicar al menos un destinatario.");
      setSending(false);
      return;
    }

    const composedBody = signature
      ? `${body || ""}<br/><br/>${signature}`
      : body;

    const serializedAttachments = await Promise.all(
      (attachments || []).map(async (file) => ({
        "@odata.type": "#microsoft.graph.fileAttachment",
        name: file.name,
        contentType: file.type || "application/octet-stream",
        contentBytes: await fileToBase64(file),
      }))
    );

    try {
      await sendMail(instance, {
        account: resolvedAccount,
        toRecipients: recipients,
        subject,
        content: composedBody,
        attachments: serializedAttachments,
      });

      setSendFeedback("Correo enviado correctamente.");
      setIsComposerOpen(false);
    } catch (sendMailError) {
      console.error(sendMailError);
      setSendError(sendMailError.message || "No se pudo enviar el correo.");
    } finally {
      setSending(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(0);
    handleFetch(0);
  };

  const handlePageChange = (direction) => {
    const nextPage = direction === "next" ? page + 1 : Math.max(page - 1, 0);
    handleFetch(nextPage);
  };

  useEffect(() => {
    handleFetch(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyNew, resolvedAccount]);

  useEffect(() => {
    const loadSignature = async () => {
      if (!resolvedAccount) return;
      try {
        const userSignature = await fetchMailSignature(instance, {
          account: resolvedAccount,
        });
        setSignature(userSignature);
        setSignatureError("");
      } catch (signatureFetchError) {
        console.error(signatureFetchError);
        setSignatureError(
          signatureFetchError.message || "No se pudo obtener la firma"
        );
      }
    };

    loadSignature();
  }, [instance, resolvedAccount]);

  const showingFrom = page * PAGE_SIZE + (emails.length ? 1 : 0);
  const showingTo = page * PAGE_SIZE + emails.length;

  const formatSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleAttachmentDownload = (attachment) => {
    if (!attachment?.contentBytes) return;
    const blob = new Blob(
      [Uint8Array.from(atob(attachment.contentBytes), (char) => char.charCodeAt(0))],
      { type: attachment.contentType || "application/octet-stream" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = attachment.name || "adjunto";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-violet-600">
            Centro de mensajes
          </p>
          <h1 className="text-2xl font-semibold text-gray-900">
            Bandeja de correos
          </h1>
          <p className="text-sm text-gray-500">
            Consulta, busca y envía correos desde Microsoft 365 usando Graph
            API. Limita las solicitudes a mensajes nuevos para mantener el
            rendimiento.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleFetch(0)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
            disabled={loading}
          >
            <ArrowPathIcon
              className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
            />
            Actualizar
          </button>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={onlyNew}
              onChange={(e) => {
                setOnlyNew(e.target.checked);
                setPage(0);
              }}
              className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            Solo correos nuevos
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Lista de correos */}
        <div className="lg:col-span-1">
          <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 p-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <EnvelopeOpenIcon className="h-5 w-5 text-violet-600" />
                <span>
                  Última sincronización: {" "}
                  <strong className="text-gray-900">
                    {lastSync ? formatDate(lastSync) : "Pendiente"}
                  </strong>
                </span>
              </div>
              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}
              <form
                onSubmit={handleSearch}
                className="mt-3 flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar en correos"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-3 text-sm shadow-sm focus:border-violet-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  Buscar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSendFeedback("");
                    setSendError("");
                    setIsComposerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-transparent bg-violet-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                  Nuevo
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto bg-gray-50">
              {loading ? (
                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                  Cargando correos...
                </div>
              ) : emails.length === 0 ? (
                <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-500">
                  No se encontraron correos para mostrar.
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {emails.map((message) => {
                    const isActive = selectedMessage?.id === message.id;
                    return (
                      <li key={message.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(message)}
                          className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition ${
                            isActive
                              ? "bg-violet-50/80 ring-2 ring-inset ring-violet-200"
                              : message.isRead
                                ? "bg-white hover:bg-gray-50"
                                : "bg-violet-50 hover:bg-violet-100"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p
                              className={`text-sm font-semibold ${
                                message.isRead ? "text-gray-800" : "text-violet-900"
                              }`}
                            >
                              {message.subject || "(Sin asunto)"}
                            </p>
                            <span
                              className={`flex h-2 w-2 rounded-full ${
                                message.isRead ? "bg-gray-300" : "bg-violet-500"
                              }`}
                              aria-hidden
                            />
                          </div>
                          <p className="text-xs font-medium text-gray-700">
                            {buildSender(message)}
                          </p>
                          <p className="line-clamp-2 text-xs text-gray-500">
                            {message.bodyPreview || "Sin vista previa"}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-gray-500">
                            <span>
                              {message.isRead ? "Leído" : "Nuevo"}
                            </span>
                            <span>{formatDate(message.receivedDateTime)}</span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 bg-white px-4 py-3 text-sm text-gray-600">
              <div>
                {emails.length > 0 && total > 0
                  ? `Mostrando ${showingFrom}-${Math.min(showingTo, total)} de ${total}`
                  : ""}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange("prev")}
                  disabled={page === 0 || loading}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => handlePageChange("next")}
                  disabled={
                    loading ||
                    emails.length < PAGE_SIZE ||
                    (page + 1) * PAGE_SIZE >= total
                  }
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Detalle + enviar */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex h-[70vh] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">
              <div className="flex items-center gap-2">
                <InboxIcon className="h-5 w-5 text-violet-600" />
                <span>Detalle del correo</span>
              </div>
              {selectedMessage && (
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  {selectedMessage.isRead ? "Leído" : "Nuevo"}
                </span>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {!selectedMessage ? (
                <p className="text-sm text-gray-500">
                  Selecciona un correo para ver su contenido.
                </p>
              ) : detailLoading ? (
                <p className="text-sm text-gray-500">Cargando detalle...</p>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {selectedMessage.subject || "(Sin asunto)"}
                  </h2>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                    <div>
                      <p className="font-medium text-gray-900">De</p>
                      <p>{buildSender(selectedMessage)}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Recibido</p>
                      <p className="text-gray-500">
                        {formatDate(selectedMessage.receivedDateTime)}
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="text-sm text-gray-700">
                      <p className="font-medium text-gray-900">Para</p>
                      <p>
                        {selectedMessage.toRecipients
                          ?.map((r) => r.emailAddress?.address)
                          .join(", ") || "(Sin destinatarios)"}
                      </p>
                    </div>
                    {selectedMessage.ccRecipients?.length ? (
                      <div className="text-sm text-gray-700">
                        <p className="font-medium text-gray-900">CC</p>
                        <p>
                          {selectedMessage.ccRecipients
                            ?.map((r) => r.emailAddress?.address)
                            .join(", ")}
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <div
                    className="prose max-w-none rounded-lg border border-gray-100 bg-gray-50/60 p-4 text-sm text-gray-800"
                    dangerouslySetInnerHTML={{
                      __html:
                        selectedMessage?.body?.content ||
                        selectedMessage.bodyPreview,
                    }}
                  />
                  {attachments.length > 0 && (
                    <div className="space-y-2 rounded-lg border border-gray-100 bg-gray-50 p-4">
                      <p className="text-sm font-semibold text-gray-900">
                        Adjuntos ({attachments.length})
                      </p>
                      <ul className="space-y-2 text-sm text-gray-700">
                        {attachments.map((attachment) => (
                          <li
                            key={attachment.id}
                            className="flex items-start justify-between gap-3 rounded-md border border-gray-100 bg-white px-3 py-2"
                          >
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">
                                {attachment.name || "(Sin nombre)"}
                                {attachment.isInline && " (inline)"}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatSize(attachment.size)}
                              </span>
                            </div>
                            {attachment.contentBytes ? (
                              <button
                                type="button"
                                onClick={() => handleAttachmentDownload(attachment)}
                                className="rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
                              >
                                Descargar
                              </button>
                            ) : (
                              <span className="text-xs text-amber-600">
                                No disponible para descarga
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <NuevoCorreoModal
        open={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onSend={handleSend}
        loading={sending}
        defaultSignature={signature}
        feedback={sendFeedback}
        error={sendError}
      />

      {signatureError && (
        <p className="text-sm text-amber-600">
          {signatureError}. Se usará el cuerpo sin firma configurada.
        </p>
      )}
    </div>
  );
}
