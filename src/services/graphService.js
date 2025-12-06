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

  const response = await instance.acquireTokenSilent({
    ...loginRequest,
    account: resolvedAccount,
  });

  return response.accessToken;
};

export const fetchUserMessages = async (
  instance,
  { lastSync, top = 10, skip = 0, account, search } = {}
) => {
  const token = await acquireGraphToken(instance, account);
  const params = new URLSearchParams({
    $top: String(top),
    $orderby: "receivedDateTime desc",
    $select: "id,subject,from,receivedDateTime,isRead,bodyPreview",
    $count: "true",
  });

  if (skip > 0) {
    params.set("$skip", String(skip));
  }

  if (search) {
    params.set("$search", `"${search}"`);
  } else if (lastSync) {
    params.set("$filter", `receivedDateTime gt ${lastSync}`);
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  if (search || params.get("$count") === "true") {
    headers["ConsistencyLevel"] = "eventual";
  }

  const response = await fetch(`${GRAPH_BASE_URL}/me/messages?${params.toString()}`, {
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudieron obtener los correos.";
    throw new Error(message);
  }

  return {
    messages: data?.value ?? [],
    total: data?.["@odata.count"] ?? 0,
    nextLink: data?.["@odata.nextLink"] ?? null,
  };
};

export const fetchMessageDetail = async (instance, { id, account } = {}) => {
  if (!id) throw new Error("Se requiere el ID del correo para ver el detalle.");

  const token = await acquireGraphToken(instance, account);
  const params = new URLSearchParams({
    $select:
      "id,subject,from,toRecipients,ccRecipients,receivedDateTime,body,bodyPreview,isRead", // prettier-ignore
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

export const fetchMessageAttachments = async (
  instance,
  { id, account } = {}
) => {
  if (!id) throw new Error("Se requiere el ID del correo para ver los adjuntos.");

  const token = await acquireGraphToken(instance, account);
  const params = new URLSearchParams({
    $select: "id,name,contentType,size,isInline,contentId,contentBytes",
  });

  const response = await fetch(
    `${GRAPH_BASE_URL}/me/messages/${id}/attachments?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudieron obtener los adjuntos.";
    throw new Error(message);
  }

  return data?.value ?? [];
};

export const sendMail = async (
  instance,
  { account, toRecipients = [], subject, content, attachments = [] }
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
