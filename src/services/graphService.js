import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { loginRequest } from "../auth-config";

const GRAPH_BASE_URL = "https://graph.microsoft.com/v1.0";

const buildAccount = (instance, account) => {
  if (account) return account;
  const activeAccount = instance.getActiveAccount();
  if (activeAccount) return activeAccount;
  const allAccounts = instance.getAllAccounts?.() ?? [];
  return allAccounts[0];
};

export const acquireGraphToken = async (instance, account) => {
  const resolvedAccount = buildAccount(instance, account);

  if (!resolvedAccount) {
    throw new Error("No hay una cuenta activa de Microsoft para obtener el token.");
  }

  try {
    const response = await instance.acquireTokenSilent({
      ...loginRequest,
      account: resolvedAccount,
    });
    return response.accessToken;
  } catch (error) {
    // El token silencioso puede caducar o requerir consentimiento nuevo; sin este
    // fallback el usuario queda con "no se pudieron cargar los correos" hasta que
    // cierra sesión y vuelve a entrar.
    if (error instanceof InteractionRequiredAuthError) {
      const response = await instance.acquireTokenPopup({
        ...loginRequest,
        account: resolvedAccount,
      });
      return response.accessToken;
    }
    throw error;
  }
};

export const fetchUserMessages = async (
  instance,
  { lastSync, top = 10, skip = 0, account, search, folderId, url } = {}
) => {
  const token = await acquireGraphToken(instance, account);

  let requestUrl = url;

  if (!requestUrl) {
    const params = new URLSearchParams({
      $top: String(top),
      $select:
        "id,subject,from,toRecipients,receivedDateTime,isRead,bodyPreview,hasAttachments",
      $count: "true",
    });

    if (search) {
      // Graph no admite $skip ni $orderby junto con $search: la página siguiente
      // solo se puede pedir con el @odata.nextLink que devuelve la respuesta.
      params.set("$search", `"${search}"`);
    } else {
      if (skip > 0) {
        params.set("$skip", String(skip));
      }
      if (lastSync) {
        params.set("$filter", `receivedDateTime gt ${lastSync}`);
      }
      params.set("$orderby", "receivedDateTime desc");
    }

    const basePath = folderId
      ? `${GRAPH_BASE_URL}/me/mailFolders/${folderId}/messages`
      : `${GRAPH_BASE_URL}/me/messages`;

    requestUrl = `${basePath}?${params.toString()}`;
  }

  const response = await fetch(requestUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      ConsistencyLevel: "eventual",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudieron obtener los correos.";
    throw new Error(message);
  }

  return {
    messages: data?.value ?? [],
    total: typeof data?.["@odata.count"] === "number" ? data["@odata.count"] : null,
    nextLink: data?.["@odata.nextLink"] ?? null,
  };
};

export const fetchMessageDetail = async (instance, { id, account } = {}) => {
  if (!id) throw new Error("Se requiere el ID del correo para ver el detalle.");

  const token = await acquireGraphToken(instance, account);
  const params = new URLSearchParams({
    $select:
      "id,subject,from,toRecipients,ccRecipients,receivedDateTime,body,bodyPreview,isRead,hasAttachments",
    // Solo los metadatos: el contenido de cada adjunto se pide al descargarlo.
    // Ojo: este $select solo admite propiedades del tipo base "attachment"; las del
    // derivado fileAttachment (contentId, contentBytes) llegan al pedir el adjunto.
    $expand: "attachments($select=id,name,contentType,size,isInline)",
  });

  const response = await fetch(
    `${GRAPH_BASE_URL}/me/messages/${id}?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudo obtener el detalle del correo.";
    throw new Error(message);
  }

  return data;
};

export const fetchAttachmentContent = async (
  instance,
  { messageId, attachmentId, account } = {}
) => {
  if (!messageId || !attachmentId) {
    throw new Error("Se requiere el correo y el adjunto para descargarlo.");
  }

  const token = await acquireGraphToken(instance, account);
  const response = await fetch(
    `${GRAPH_BASE_URL}/me/messages/${messageId}/attachments/${attachmentId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudo descargar el adjunto.";
    throw new Error(message);
  }

  return data;
};

export const markMessageRead = async (instance, { id, account } = {}) => {
  if (!id) return;

  const token = await acquireGraphToken(instance, account);
  const response = await fetch(`${GRAPH_BASE_URL}/me/messages/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isRead: true }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = data?.error?.message || "No se pudo marcar el correo como leído.";
    throw new Error(message);
  }
};

export const sendMail = async (
  instance,
  { account, toRecipients = [], ccRecipients = [], subject, content, attachments = [] }
) => {
  if (!toRecipients.length) {
    throw new Error("Debe indicar al menos un destinatario.");
  }

  const token = await acquireGraphToken(instance, account);
  const response = await fetch(`${GRAPH_BASE_URL}/me/sendMail`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: {
        subject: subject || "(Sin asunto)",
        body: {
          contentType: "HTML",
          content: content || "",
        },
        toRecipients: toRecipients.map((address) => ({
          emailAddress: { address },
        })),
        ccRecipients: ccRecipients.map((address) => ({
          emailAddress: { address },
        })),
        attachments,
      },
      saveToSentItems: true,
    }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = data?.error?.message || "No se pudo enviar el correo.";
    throw new Error(message);
  }
};

export const fetchMailSignature = async (instance, { account } = {}) => {
  const token = await acquireGraphToken(instance, account);
  const response = await fetch(
    `${GRAPH_BASE_URL}/me?$select=displayName,mail,userPrincipalName`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudo obtener la firma.";
    throw new Error(message);
  }

  const email = data?.mail || data?.userPrincipalName || "";
  const name = data?.displayName || "Equipo";

  return `
    <p style="margin:0;">Saludos,</p>
    <p style="margin:0; font-weight:600;">${name}</p>
    <p style="margin:0; color:#6d28d9;">${email}</p>
  `;
};
