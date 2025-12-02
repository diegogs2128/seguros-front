import { useEffect, useMemo, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { ArrowPathIcon, EnvelopeOpenIcon } from "@heroicons/react/24/outline";
import { fetchUserMessages } from "../../services/graphService";

const LAST_SYNC_KEY = "correos-last-sync";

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
  const [error, setError] = useState("");
  const [onlyNew, setOnlyNew] = useState(true);
  const [lastSync, setLastSync] = useState(() =>
    localStorage.getItem(LAST_SYNC_KEY) || ""
  );

  const resolvedAccount = useMemo(() => {
    return instance.getActiveAccount() || accounts[0] || null;
  }, [accounts, instance]);

  const handleFetch = async () => {
    setLoading(true);
    setError("");

    try {
      const messages = await fetchUserMessages(instance, {
        account: resolvedAccount,
        lastSync: onlyNew && lastSync ? lastSync : undefined,
      });

      setEmails(messages);

      const nextSync = new Date().toISOString();
      setLastSync(nextSync);
      localStorage.setItem(LAST_SYNC_KEY, nextSync);
    } catch (fetchError) {
      setError(fetchError.message || "No se pudieron cargar los correos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyNew]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Bandeja de correos</h1>
          <p className="text-sm text-gray-500">
            Consulta tus correos desde Microsoft 365 usando Graph API. Las
            solicitudes pueden limitarse para traer solo los mensajes nuevos y
            evitar saturar la aplicación.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={onlyNew}
              onChange={(e) => setOnlyNew(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            Solo correos nuevos
          </label>
          <button
            type="button"
            onClick={handleFetch}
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

      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <EnvelopeOpenIcon className="h-5 w-5 text-violet-600" />
            <span>
              Última sincronización: {lastSync ? formatDate(lastSync) : "Pendiente"}
            </span>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  Asunto
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  Remitente
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  Recibido
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">
                    Cargando correos...
                  </td>
                </tr>
              ) : emails.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">
                    No se encontraron correos para mostrar.
                  </td>
                </tr>
              ) : (
                emails.map((message) => (
                  <tr key={message.id} className="hover:bg-violet-50/40">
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
      </div>
    </div>
  );
}
