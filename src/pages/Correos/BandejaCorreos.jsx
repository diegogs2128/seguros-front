import { useEffect, useMemo, useState } from "react";
import { useMsal } from "@azure/msal-react";
import {
  ArrowPathIcon,
  EnvelopeOpenIcon,
  PaperAirplaneIcon,
  MagnifyingGlassIcon,
  InboxIcon,
} from "@heroicons/react/24/outline";
import {
  fetchMessageDetail,
  fetchUserMessages,
  sendMail,
} from "../../services/graphService";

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
  const [onlyNew, setOnlyNew] = useState(false); // mejor desactivado por defecto
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [selectedMessage, setSelectedMessage] = useState(null);

  const [lastSync, setLastSync] = useState(
    () => localStorage.getItem(LAST_SYNC_KEY) || ""
  );

  const [sendFeedback, setSendFeedback] = useState("");
  const [sendError, setSendError] = useState("");
  const [sendForm, setSendForm] = useState({
    to: "",
    subject: "",
    body: "",
  });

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
      debugger;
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
    setDetailLoading(true);
    setError("");

    try {
      const detail = await fetchMessageDetail(instance, {
        id: message.id,
        account: resolvedAccount,
      });
      setSelectedMessage(detail);
    } catch (detailError) {
      console.error(detailError);
      setError(
        detailError.message || "No se pudo cargar el detalle del correo."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();
    if (!resolvedAccount) return;

    setSending(true);
    setSendFeedback("");
    setSendError("");

    const recipients = sendForm.to
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean);

    try {
      await sendMail(instance, {
        account: resolvedAccount,
        toRecipients: recipients,
        subject: sendForm.subject,
        content: sendForm.body,
      });

      setSendFeedback("Correo enviado correctamente.");
      setSendForm({ to: "", subject: "", body: "" });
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

  const showingFrom = page * PAGE_SIZE + (emails.length ? 1 : 0);
  const showingTo = page * PAGE_SIZE + emails.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Bandeja de correos
          </h1>
          <p className="text-sm text-gray-500">
            Consulta, busca y envía correos desde Microsoft 365 usando Graph
            API. Puedes limitar las solicitudes a nuevos mensajes para evitar
            saturar la aplicación.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar en correos"
                className="w-48 rounded-md border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              Buscar
            </button>
          </form>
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
            Solo correos nuevos desde la última sincronización
          </label>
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
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Tabla de correos */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <EnvelopeOpenIcon className="h-5 w-5 text-violet-600" />
                <span>
                  Última sincronización:{" "}
                  {lastSync ? formatDate(lastSync) : "Pendiente"}
                </span>
              </div>
              {error && (
                <p className="text-sm text-red-600 max-w-md text-right">
                  {error}
                </p>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Asunto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Remitente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Recibido
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-10 text-center text-sm text-gray-500"
                      >
                        Cargando correos...
                      </td>
                    </tr>
                  ) : emails.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-10 text-center text-sm text-gray-500"
                      >
                        No se encontraron correos para mostrar.
                      </td>
                    </tr>
                  ) : (
                    emails.map((message) => (
                      <tr
                        key={message.id}
                        className="cursor-pointer hover:bg-violet-50/40"
                        onClick={() => handleSelect(message)}
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {message.subject || "(Sin asunto)"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {buildSender(message)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {formatDate(message.receivedDateTime)}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {message.isRead ? (
                            <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              Leído
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                              Nuevo
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-gray-600">
                {emails.length > 0 && total > 0
                  ? `Mostrando ${showingFrom}-${Math.min(
                      showingTo,
                      total
                    )} de ${total}`
                  : ""}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange("prev")}
                  disabled={page === 0 || loading}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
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
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Detalle + enviar */}
        <div className="space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">
              <InboxIcon className="h-5 w-5 text-violet-600" />
              Detalle del correo
            </div>
            <div className="p-4">
              {!selectedMessage ? (
                <p className="text-sm text-gray-500">
                  Selecciona un correo para ver su contenido.
                </p>
              ) : detailLoading ? (
                <p className="text-sm text-gray-500">Cargando detalle...</p>
              ) : (
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {selectedMessage.subject || "(Sin asunto)"}
                  </h2>
                  <div className="text-sm text-gray-700">
                    <p className="font-medium">
                      {buildSender(selectedMessage)}
                    </p>
                    <p className="text-gray-500">
                      {formatDate(selectedMessage.receivedDateTime)}
                    </p>
                  </div>
                  <div className="text-sm text-gray-700">
                    <p className="font-medium text-gray-900">Para:</p>
                    <p>
                      {selectedMessage.toRecipients
                        ?.map((r) => r.emailAddress?.address)
                        .join(", ") || "(Sin destinatarios)"}
                    </p>
                  </div>
                  {selectedMessage.ccRecipients?.length ? (
                    <div className="text-sm text-gray-700">
                      <p className="font-medium text-gray-900">CC:</p>
                      <p>
                        {selectedMessage.ccRecipients
                          ?.map((r) => r.emailAddress?.address)
                          .join(", ")}
                      </p>
                    </div>
                  ) : null}
                  <div
                    className="prose max-w-none text-sm text-gray-800"
                    dangerouslySetInnerHTML={{
                      __html:
                        selectedMessage?.body?.content ||
                        selectedMessage.bodyPreview,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">
              <PaperAirplaneIcon className="h-5 w-5 text-violet-600" />
              Enviar correo
            </div>
            <form className="space-y-4 p-4" onSubmit={handleSend}>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Para
                </label>
                <input
                  type="text"
                  value={sendForm.to}
                  onChange={(e) =>
                    setSendForm((prev) => ({ ...prev, to: e.target.value }))
                  }
                  placeholder="destino@dominio.com, otro@dominio.com"
                  className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Asunto
                </label>
                <input
                  type="text"
                  value={sendForm.subject}
                  onChange={(e) =>
                    setSendForm((prev) => ({
                      ...prev,
                      subject: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="Asunto del correo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Mensaje
                </label>
                <textarea
                  rows="5"
                  value={sendForm.body}
                  onChange={(e) =>
                    setSendForm((prev) => ({ ...prev, body: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  placeholder="Escribe tu mensaje..."
                />
              </div>
              {sendFeedback && (
                <p className="text-sm text-green-600">{sendFeedback}</p>
              )}
              {sendError && (
                <p className="text-sm text-red-600">{sendError}</p>
              )}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-md border border-transparent bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <PaperAirplaneIcon
                    className={`h-5 w-5 ${sending ? "animate-pulse" : ""}`}
                  />
                  {sending ? "Enviando..." : "Enviar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
