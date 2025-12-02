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
  { lastSync, top = 25, account } = {}
) => {
  const token = await acquireGraphToken(instance, account);
  const params = new URLSearchParams({
    $top: String(top),
    $orderby: "receivedDateTime desc",
    $select: "id,subject,from,receivedDateTime,isRead,bodyPreview",
  });

  if (lastSync) {
    params.set("$filter", `receivedDateTime gt ${lastSync}`);
  }

  const response = await fetch(`${GRAPH_BASE_URL}/me/messages?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || "No se pudieron obtener los correos.";
    throw new Error(message);
  }

  return data?.value ?? [];
};
