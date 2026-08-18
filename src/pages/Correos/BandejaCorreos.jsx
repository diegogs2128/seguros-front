import { useEffect, useMemo, useRef, useState } from "react";
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  EnvelopeOpenIcon,
  MagnifyingGlassIcon,
  InboxIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PencilSquareIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import {
  fetchAttachmentContent,
  fetchMessageDetail,
  fetchUserMessages,
  fetchMailSignature,
  markMessageRead,
  sendMail,
} from "../../services/graphService";
import { guardarArchivoCompartido } from "../../services/archivoCompartido";
import { clasificarCorreo } from "../../services/clasificadorCorreo";
import NuevoCorreoModal from "./NuevoCorreoModal";

const LAST_SYNC_KEY = "correos-last-sync";
const PAGE_SIZE = 10;
// Graph rechaza la petición completa de sendMail cuando los adjuntos en línea
// superan ~3 MB; por encima de eso haría falta una sesión de carga.
const MAX_ADJUNTOS_BYTES = 3 * 1024 * 1024;

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString();
};

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const escapeHtml = (texto = "") =>
  texto.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

// Limpieza mínima para citar el correo original dentro del editor de respuesta:
// elimina lo ejecutable (scripts, manejadores on*, URLs javascript:). La VISTA del
// correo no pasa por aquí — se muestra en un iframe sandbox que bloquea todo script.
const sanitizarHtml = (html) => {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  doc
    .querySelectorAll("script,iframe,object,embed,link,meta,form")
    .forEach((nodo) => nodo.remove());
  doc.querySelectorAll("*").forEach((el) => {
    for (const atributo of [...el.attributes]) {
      if (
        atributo.name.toLowerCase().startsWith("on") ||
        /^\s*javascript:/i.test(atributo.value || "")
      ) {
        el.removeAttribute(atributo.name);
      }
    }
  });
  return doc.body.innerHTML;
};

// El cuerpo del correo es HTML de un remitente externo: se renderiza dentro de un
// iframe sandbox (sin allow-scripts ni allow-same-origin) para que nada de lo que
// traiga pueda ejecutarse con la sesión del usuario ni tocar el DOM de la app.
const construirDocumentoCuerpo = (message) => {
  const esHtml = (message?.body?.contentType || "").toLowerCase() === "html";
  const contenido = message?.body?.content ?? message?.bodyPreview ?? "";
  const cuerpo = esHtml
    ? contenido
    : `<pre style="white-space:pre-wrap;font-family:inherit;margin:0;">${escapeHtml(contenido)}</pre>`;
  return `<!doctype html><html><head><meta charset="utf-8"/><base target="_blank"/><style>body{margin:0;padding:12px;font-family:ui-sans-serif,system-ui,'Segoe UI',sans-serif;font-size:14px;color:#1f2937;word-break:break-word;}img{max-width:100%;height:auto;}</style></head><body>${cuerpo}</body></html>`;
};

const base64ABlob = (base64, contentType) => {
  const binario = atob(base64 || "");
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) {
    bytes[i] = binario.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType || "application/octet-stream" });
};

const esPdf = (adjunto) =>
  (adjunto?.contentType || "").toLowerCase().includes("pdf") ||
  (adjunto?.name || "").toLowerCase().endsWith(".pdf");

const separarDirecciones = (texto) =>
  (texto || "")
    .split(/[,;]/)
    .map((direccion) => direccion.trim())
    .filter(Boolean);

const conPrefijo = (prefijo, asunto) => {
  const texto = asunto || "";
  return texto.toLowerCase().startsWith(`${prefijo.toLowerCase()}:`)
    ? texto
    : `${prefijo}: ${texto}`;
};

const MAIN_FOLDERS = [
  {
    id: "inbox",
    label: "Bandeja de entrada",
    description: "Mensajes recibidos recientemente",
    icon: InboxIcon,
  },
  {
    id: "sentitems",
    label: "Elementos enviados",
    description: "Correos ya enviados",
    icon: PaperAirplaneIcon,
  },
  {
    id: "drafts",
    label: "Borradores",
    description: "Correos guardados como borrador",
    icon: Squares2X2Icon,
  },
];

const buildSender = (message) => {
  const email = message?.from?.emailAddress?.address;
  const name = message?.from?.emailAddress?.name;
  if (name && email) return `${name} <${email}>`;
  return email || name || "Remitente desconocido";
};

export default function BandejaCorreos() {
  const { instance, accounts } = useMsal();
  const navigate = useNavigate();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [signatureError, setSignatureError] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(null);
  const [hasNext, setHasNext] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState("inbox");

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [composerInitial, setComposerInitial] = useState(null);
  const [descargandoId, setDescargandoId] = useState(null);

  const [lastSync, setLastSync] = useState(
    () => localStorage.getItem(LAST_SYNC_KEY) || ""
  );

  const [sendError, setSendError] = useState("");
  const [signature, setSignature] = useState("");

  // En modo búsqueda Graph no acepta $skip: cada página siguiente solo existe como
  // el nextLink que devolvió la anterior. Aquí se guarda el link de cada página ya
  // visitada para poder ir hacia adelante y hacia atrás.
  const nextLinksRef = useRef([]);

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

    const enBusqueda = Boolean(search.trim());

    try {
      const useLastSync = onlyNew && lastSync && !enBusqueda;

      let resultado;
      if (enBusqueda && pageIndex > 0) {
        const link = nextLinksRef.current[pageIndex];
        if (!link) {
          setLoading(false);
          return;
        }
        resultado = await fetchUserMessages(instance, {
          account: resolvedAccount,
          url: link,
        });
      } else {
        if (pageIndex === 0) {
          nextLinksRef.current = [];
        }
        resultado = await fetchUserMessages(instance, {
          account: resolvedAccount,
          lastSync: useLastSync ? lastSync : undefined,
          search: search.trim() || undefined,
          top: PAGE_SIZE,
          skip: pageIndex * PAGE_SIZE,
          folderId: selectedFolder,
        });
      }

      nextLinksRef.current[pageIndex + 1] = resultado.nextLink;

      setEmails(resultado.messages);
      setPage(pageIndex);
      setTotal(enBusqueda ? null : resultado.total);
      setHasNext(
        enBusqueda
          ? Boolean(resultado.nextLink)
          : resultado.total != null
            ? (pageIndex + 1) * PAGE_SIZE < resultado.total
            : resultado.messages.length === PAGE_SIZE
      );

      // La marca de sincronización solo tiene sentido al ver lo más reciente de la
      // bandeja de entrada; si se actualizara al paginar o al mirar otra carpeta,
      // "solo correos nuevos" compararía contra hace unos segundos y saldría vacío.
      if (
        !enBusqueda &&
        selectedFolder === "inbox" &&
        pageIndex === 0 &&
        resultado.messages.length > 0
      ) {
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

  // Las firmas y logos de los correos vienen como imágenes incrustadas: el HTML las
  // referencia con src="cid:..." apuntando a un adjunto interno del mensaje, que el
  // navegador no sabe resolver. Aquí se descargan y se reemplaza cada cid: por la
  // imagen en base64, para que el cuerpo se vea completo dentro del iframe.
  const incrustarImagenesInline = async (detalle) => {
    const incrustadas = (detalle.attachments || []).filter(
      (adjunto) =>
        adjunto.isInline && (adjunto.contentType || "").startsWith("image/")
    );
    if (!incrustadas.length || !detalle.body?.content) return detalle;

    let html = detalle.body.content;
    await Promise.all(
      incrustadas.map(async (adjunto) => {
        try {
          // El contentId solo existe en el tipo fileAttachment, y el listado de
          // adjuntos del detalle no puede pedirlo: se toma de la descarga completa.
          const contenido = await fetchAttachmentContent(instance, {
            messageId: detalle.id,
            attachmentId: adjunto.id,
            account: resolvedAccount,
          });
          if (!contenido.contentId || !contenido.contentBytes) return;
          const dataUri = `data:${contenido.contentType || "image/png"};base64,${contenido.contentBytes}`;
          html = html.split(`cid:${contenido.contentId}`).join(dataUri);
        } catch (imagenError) {
          // Una imagen que no se pudo bajar no debe impedir leer el correo.
          console.error(imagenError);
        }
      })
    );
    return { ...detalle, body: { ...detalle.body, content: html } };
  };

  const handleSelect = async (message) => {
    if (!message?.id) return;
    setSelectedMessage({
      ...message,
      body: { content: message.bodyPreview, contentType: "text" },
    });
    setDetailLoading(true);
    setError("");

    if (!message.isRead) {
      markMessageRead(instance, { id: message.id, account: resolvedAccount })
        .then(() => {
          setEmails((prev) =>
            prev.map((m) => (m.id === message.id ? { ...m, isRead: true } : m))
          );
        })
        .catch((markError) => console.error(markError));
    }

    try {
      const detail = await fetchMessageDetail(instance, {
        id: message.id,
        account: resolvedAccount,
      });
      setSelectedMessage({
        ...(await incrustarImagenesInline(detail)),
        isRead: true,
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

  const handleSend = async ({ to, cc, subject, body, attachments }) => {
    if (!resolvedAccount) return;

    setSending(true);
    setSendError("");

    const recipients = separarDirecciones(to);
    const copias = separarDirecciones(cc);

    if (!recipients.length) {
      setSendError("Debes indicar al menos un destinatario.");
      setSending(false);
      return;
    }

    const totalBytes = (attachments || []).reduce(
      (suma, file) => suma + (file.size || 0),
      0
    );
    if (totalBytes > MAX_ADJUNTOS_BYTES) {
      setSendError(
        `Los adjuntos suman ${formatBytes(totalBytes)} y el máximo por correo es 3 MB.`
      );
      setSending(false);
      return;
    }

    const serializedAttachments = await Promise.all(
      (attachments || []).map(async (file) => ({
        "@odata.type": "#microsoft.graph.fileAttachment",
        name: file.name,
        contentType: file.type || "application/octet-stream",
        contentBytes: await fileToBase64(file),
      }))
    );

    try {
      // La firma ya viene dentro del cuerpo: el editor la carga al abrirse.
      await sendMail(instance, {
        account: resolvedAccount,
        toRecipients: recipients,
        ccRecipients: copias,
        subject,
        content: body,
        attachments: serializedAttachments,
      });

      setIsComposerOpen(false);
      setComposerInitial(null);
      Swal.fire({
        icon: "success",
        title: "Correo enviado",
        timer: 2200,
        showConfirmButton: false,
      });
    } catch (sendMailError) {
      console.error(sendMailError);
      setSendError(sendMailError.message || "No se pudo enviar el correo.");
    } finally {
      setSending(false);
    }
  };

  const citarCorreo = (mensaje) => {
    const esHtml = (mensaje?.body?.contentType || "").toLowerCase() === "html";
    const original = esHtml
      ? sanitizarHtml(mensaje?.body?.content || "")
      : `<pre style="white-space:pre-wrap;font-family:inherit;">${escapeHtml(
          mensaje?.body?.content || mensaje?.bodyPreview || ""
        )}</pre>`;
    return (
      `<hr style="border:none;border-top:1px solid #d1d5db;margin:16px 0 8px;"/>` +
      `<p style="color:#6b7280;font-size:12px;margin:0 0 8px;">El ${formatDate(
        mensaje?.receivedDateTime
      )}, ${escapeHtml(buildSender(mensaje))} escribió:</p>` +
      original
    );
  };

  const abrirComposer = (inicial) => {
    setSendError("");
    setComposerInitial(inicial);
    setIsComposerOpen(true);
  };

  const handleResponder = (modo) => {
    const mensaje = selectedMessage;
    if (!mensaje) return;

    const yo = (resolvedAccount?.username || "").toLowerCase();
    const remitente = mensaje?.from?.emailAddress?.address || "";

    let to = [];
    let cc = [];
    if (modo === "responder") {
      to = [remitente].filter(Boolean);
    } else if (modo === "responderTodos") {
      const destinatarios = (mensaje.toRecipients || [])
        .map((r) => r.emailAddress?.address)
        .filter(Boolean);
      to = [...new Set([remitente, ...destinatarios])].filter(
        (direccion) => direccion && direccion.toLowerCase() !== yo
      );
      cc = [
        ...new Set(
          (mensaje.ccRecipients || [])
            .map((r) => r.emailAddress?.address)
            .filter(
              (direccion) => direccion && direccion.toLowerCase() !== yo
            )
        ),
      ];
    }

    abrirComposer({
      to: to.join(", "),
      cc: cc.join(", "),
      subject: conPrefijo(modo === "reenviar" ? "RV" : "RE", mensaje.subject),
      body: `<p><br/></p>${signature || ""}${citarCorreo(mensaje)}`,
    });
  };

  const obtenerArchivoAdjunto = async (adjunto) => {
    const contenido = await fetchAttachmentContent(instance, {
      messageId: selectedMessage.id,
      attachmentId: adjunto.id,
      account: resolvedAccount,
    });
    return new File(
      [base64ABlob(contenido.contentBytes, contenido.contentType)],
      contenido.name || "adjunto",
      { type: contenido.contentType || "application/octet-stream" }
    );
  };

  const handleDescargarAdjunto = async (adjunto) => {
    setDescargandoId(adjunto.id);
    setError("");
    try {
      const archivo = await obtenerArchivoAdjunto(adjunto);
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.name;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(url);
    } catch (descargaError) {
      console.error(descargaError);
      setError(descargaError.message || "No se pudo descargar el adjunto.");
    } finally {
      setDescargandoId(null);
    }
  };

  // Puente con el resto del sistema: el PDF adjunto se descarga una sola vez y se
  // deja en el almacén compartido para que la pantalla destino lo tome al montarse,
  // sin que el usuario tenga que guardarlo en disco y volver a subirlo.
  const handleUsarAdjunto = async (adjunto, destino) => {
    setDescargandoId(adjunto.id);
    setError("");
    try {
      const archivo = await obtenerArchivoAdjunto(adjunto);
      guardarArchivoCompartido(archivo, destino);
      if (destino === "registro-poliza") {
        navigate("/poliza/registro-pdf");
      } else {
        await Swal.fire({
          icon: "info",
          title: "Elige la preliquidación",
          text: `Al abrir la preliquidación de destino, "${archivo.name}" se cargará automáticamente para importar.`,
          confirmButtonText: "Entendido",
        });
        navigate("/preliquidacion/lista");
      }
    } catch (puenteError) {
      console.error(puenteError);
      setError(puenteError.message || "No se pudo preparar el adjunto.");
      setDescargandoId(null);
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
  }, [onlyNew, resolvedAccount, selectedFolder]);

  useEffect(() => {
    setSelectedMessage(null);
    setPage(0);
  }, [selectedFolder]);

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
  const adjuntosVisibles = (selectedMessage?.attachments || []).filter(
    (adjunto) => !adjunto.isInline
  );
  const clasificacionSeleccion = selectedMessage
    ? clasificarCorreo(selectedMessage)
    : null;
  const primerPdf = adjuntosVisibles.find(esPdf) || null;

  const lineaRemitente = (message) =>
    selectedFolder === "inbox"
      ? buildSender(message)
      : `Para: ${
          (message.toRecipients || [])
            .map((r) => r.emailAddress?.address)
            .filter(Boolean)
            .join(", ") || "(sin destinatario)"
        }`;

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
            Consulta, busca y envía correos desde Microsoft 365. Los PDF
            adjuntos se pueden mandar directo a registro de póliza o a la
            importación de liquidaciones.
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

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Carpetas principales */}
        <div className="lg:col-span-1">
          <div className="flex h-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Carpetas</h2>
            <p className="text-sm text-gray-500">
              Accede rápidamente a tus bandejas principales.
            </p>
            <ul className="flex flex-col gap-3">
              {MAIN_FOLDERS.map((folder) => {
                const Icon = folder.icon;
                const isActive = selectedFolder === folder.id;
                return (
                  <li key={folder.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedFolder(folder.id)}
                      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left transition ${
                        isActive
                          ? "border-violet-200 bg-violet-50 text-violet-900 shadow-sm"
                          : "border-gray-200 bg-white text-gray-800 hover:border-violet-200 hover:bg-gray-50"
                      }`}
                    >
                      <span className="mt-0.5">
                        <Icon className={`h-5 w-5 ${isActive ? "text-violet-700" : "text-gray-500"}`} />
                      </span>
                      <span className="space-y-0.5">
                        <p className="text-sm font-semibold">{folder.label}</p>
                        <p className="text-xs text-gray-500">{folder.description}</p>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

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
                  onClick={() => abrirComposer(null)}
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
                            <span className="flex items-center gap-1">
                              {message.hasAttachments && (
                                <PaperClipIcon
                                  className="h-3.5 w-3.5 text-gray-400"
                                  aria-hidden
                                />
                              )}
                              <span
                                className={`flex h-2 w-2 rounded-full ${
                                  message.isRead ? "bg-gray-300" : "bg-violet-500"
                                }`}
                                aria-hidden
                              />
                            </span>
                          </div>
                          <p className="text-xs font-medium text-gray-700">
                            {lineaRemitente(message)}
                          </p>
                          {(() => {
                            const clasificacion = clasificarCorreo(message);
                            if (!clasificacion) return null;
                            return (
                              <div className="flex flex-wrap gap-1">
                                {clasificacion.compania && (
                                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                                    {clasificacion.compania}
                                  </span>
                                )}
                                {clasificacion.etiqueta && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                    {clasificacion.etiqueta}
                                  </span>
                                )}
                              </div>
                            );
                          })()}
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
                {emails.length > 0
                  ? total != null
                    ? `Mostrando ${showingFrom}-${Math.min(showingTo, total)} de ${total}`
                    : `Mostrando ${showingFrom}-${showingTo}`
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
                  disabled={loading || !hasNext}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Detalle */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex h-[70vh] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">
              <div className="flex items-center gap-2">
                <InboxIcon className="h-5 w-5 text-violet-600" />
                <span>Detalle del correo</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedMessage && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleResponder("responder")}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
                    >
                      <ArrowUturnLeftIcon className="h-4 w-4" />
                      Responder
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResponder("responderTodos")}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
                    >
                      <ArrowUturnLeftIcon className="h-4 w-4" />
                      A todos
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResponder("reenviar")}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700"
                    >
                      <ArrowUturnRightIcon className="h-4 w-4" />
                      Reenviar
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/poliza/lista', { state: { emailContext: selectedMessage } })}
                      className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-violet-700 transition"
                    >
                      Gestionar Póliza
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {!selectedMessage ? (
                <p className="text-sm text-gray-500">
                  Selecciona un correo para ver su contenido.
                </p>
              ) : detailLoading ? (
                <p className="text-sm text-gray-500">Cargando detalle...</p>
              ) : (
                <div className="flex h-full flex-col gap-3">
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

                  {clasificacionSeleccion?.accion && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3">
                      <p className="text-sm text-violet-900">
                        {clasificacionSeleccion.compania && (
                          <strong>{clasificacionSeleccion.compania} · </strong>
                        )}
                        Este correo parece{" "}
                        <strong>
                          {(clasificacionSeleccion.etiqueta || "").toLowerCase()}
                        </strong>
                        .
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {clasificacionSeleccion.accion === "liquidacion" &&
                          (primerPdf ? (
                            <button
                              type="button"
                              onClick={() => handleUsarAdjunto(primerPdf, "liquidacion")}
                              disabled={descargandoId === primerPdf.id}
                              className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
                            >
                              Importar liquidación ({primerPdf.name})
                            </button>
                          ) : (
                            <span className="text-xs text-violet-700">
                              No trae PDF adjunto para importar.
                            </span>
                          ))}
                        {clasificacionSeleccion.accion === "registro-poliza" &&
                          (primerPdf ? (
                            <button
                              type="button"
                              onClick={() => handleUsarAdjunto(primerPdf, "registro-poliza")}
                              disabled={descargandoId === primerPdf.id}
                              className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
                            >
                              Registrar póliza ({primerPdf.name})
                            </button>
                          ) : (
                            <span className="text-xs text-violet-700">
                              No trae PDF adjunto para registrar.
                            </span>
                          ))}
                        {clasificacionSeleccion.accion === "gestionar" && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate("/poliza/lista", {
                                state: { emailContext: selectedMessage },
                              })
                            }
                            className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
                          >
                            Gestionar Póliza
                          </button>
                        )}
                        {clasificacionSeleccion.accion === "vencimientos" && (
                          <button
                            type="button"
                            onClick={() => navigate("/poliza/vencimientos")}
                            className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
                          >
                            Ver vencimientos
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {adjuntosVisibles.length > 0 && (
                    <div className="rounded-lg border border-gray-100 bg-gray-50/60 p-3">
                      <p className="mb-2 text-sm font-medium text-gray-900">
                        Adjuntos ({adjuntosVisibles.length})
                      </p>
                      <ul className="flex flex-col gap-2">
                        {adjuntosVisibles.map((adjunto) => (
                          <li
                            key={adjunto.id}
                            className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2"
                          >
                            <PaperClipIcon className="h-4 w-4 shrink-0 text-violet-600" />
                            <span className="min-w-0 flex-1 truncate text-sm text-gray-800">
                              {adjunto.name}
                              <span className="ml-2 text-xs text-gray-400">
                                {formatBytes(adjunto.size)}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDescargarAdjunto(adjunto)}
                              disabled={descargandoId === adjunto.id}
                              title="Descargar"
                              className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 transition hover:border-violet-200 hover:text-violet-700 disabled:opacity-50"
                            >
                              <ArrowDownTrayIcon
                                className={`h-4 w-4 ${descargandoId === adjunto.id ? "animate-pulse" : ""}`}
                              />
                            </button>
                            {esPdf(adjunto) && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUsarAdjunto(adjunto, "registro-poliza")}
                                  disabled={descargandoId === adjunto.id}
                                  className="rounded-md bg-violet-600 px-2 py-1 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                                >
                                  Registrar póliza
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUsarAdjunto(adjunto, "liquidacion")}
                                  disabled={descargandoId === adjunto.id}
                                  className="rounded-md border border-violet-200 bg-violet-50 px-2 py-1 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-50"
                                >
                                  Importar liquidación
                                </button>
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <iframe
                    title="Contenido del correo"
                    sandbox="allow-popups allow-popups-to-escape-sandbox"
                    srcDoc={construirDocumentoCuerpo(selectedMessage)}
                    className="min-h-[280px] w-full flex-1 rounded-lg border border-gray-100 bg-white"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <NuevoCorreoModal
        open={isComposerOpen}
        onClose={() => {
          setIsComposerOpen(false);
          setComposerInitial(null);
        }}
        onSend={handleSend}
        loading={sending}
        defaultSignature={signature}
        initial={composerInitial}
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
