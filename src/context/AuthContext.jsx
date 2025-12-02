import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { loginRequest, msalConfig } from "../auth-config";
import ApiService from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { instance, accounts } = useMsal();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const buildUserFromAccount = (account) => ({
    nombres: account?.name || account?.username || "Usuario",
    email: account?.username,
    rol: account?.idTokenClaims?.roles?.[0] || "Usuario Microsoft",
  });

  const loginUser = (userData, token, refreshToken) => {
    setUser(userData);
    if (token) {
      localStorage.setItem("token", token);
    }
    localStorage.setItem("user", JSON.stringify(userData));
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }
  };

  const resolveAccount = useCallback(
    async (account) => {
      if (!account) return;

      setLoading(true);
      try {
        const pendingCredentials = sessionStorage.getItem(
          "pending-login-credentials"
        );
        if (pendingCredentials) {
          try {
            const { email, password } = JSON.parse(pendingCredentials);
            if (email && password) {
              const backendData = await ApiService.post("/auth/login", {
                email,
                contrasenia: password,
              });
              const { user: backendUser, accessToken, refreshToken } =
                backendData.data || {};
              if (backendUser && accessToken) {
                loginUser(backendUser, accessToken, refreshToken);
                sessionStorage.removeItem("pending-login-credentials");
                instance.setActiveAccount(account);
                return;
              }
            }
          } catch (syncError) {
            console.error(
              "No se pudo sincronizar el inicio de sesión con el backend",
              syncError
            );
          }
        }

        const tokenResponse = await instance.acquireTokenSilent({
          ...loginRequest,
          account,
        });
        instance.setActiveAccount(account);
        loginUser(buildUserFromAccount(account), tokenResponse.accessToken);
      } catch (error) {
        instance.setActiveAccount(account);
        loginUser(buildUserFromAccount(account));
        console.error("No se pudo obtener el token silenciosamente", error);
      } finally {
        setLoading(false);
      }
    },
    [instance, loginUser]
  );

  const initRan = useRef(false);

  useEffect(() => {
    if (initRan.current) return;
    initRan.current = true;

    let cancelled = false;

    const initAuth = async () => {
      setLoading(true);
      try {
        const redirectResult = await instance.handleRedirectPromise();

        if (redirectResult?.account && !cancelled) {
          await resolveAccount(redirectResult.account);
          return;
        }

        const activeAccount = instance.getActiveAccount();
        if (activeAccount && !cancelled) {
          await resolveAccount(activeAccount);
          return;
        }

        if (accounts.length > 0 && !cancelled) {
          await resolveAccount(accounts[0]);
          return;
        }

        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");
        if (token && userData && !cancelled) {
          setUser(JSON.parse(userData));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    initAuth();

    return () => {
      cancelled = true;
    };
  }, [accounts.length, instance, resolveAccount]);

  const loginWithMicrosoft = async ({ email } = {}) => {
    const activeAccount = instance.getActiveAccount();
    if (email && activeAccount?.username !== email) {
      instance.setActiveAccount(null);
    }

    sessionStorage.setItem("msal-login-hint", email || "");
    await instance.loginRedirect({
      ...loginRequest,
      loginHint: email,
      prompt: "login",
    });
  };

  const loginWithInjectedCredentials = useCallback(
    ({ email, password }) => {
      const authBase = msalConfig?.auth?.authority?.replace(/\/$/, "");
      if (!authBase) {
        throw new Error("No se encontró la autoridad de Microsoft");
      }

      const authorizeUrl = `${authBase}/oauth2/v2.0/authorize`;
      const form = document.createElement("form");
      form.method = "POST";
      form.action = authorizeUrl;
      form.style.display = "none";

      const params = {
        client_id: msalConfig?.auth?.clientId,
        response_type: "code",
        redirect_uri: msalConfig?.auth?.redirectUri || window.location.origin,
        response_mode: "query",
        scope: ["openid", "profile", "offline_access", ...loginRequest.scopes]
          .filter(Boolean)
          .join(" "),
        prompt: "login",
        login_hint: email?.trim(),
        domain_hint: "organizations",
        login: email?.trim(),
        loginfmt: email?.trim(),
        passwd: password,
      };

      Object.entries(params).forEach(([key, value]) => {
        if (!value) return;
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
      form.remove();
    },
    []
  );

  useEffect(() => {
    const hint = sessionStorage.getItem("msal-login-hint");
    if (!hint) return;

    const accountMatch = accounts.find((acc) => acc.username === hint);
    if (accountMatch) {
      instance.setActiveAccount(accountMatch);
    }
    sessionStorage.removeItem("msal-login-hint");
  }, [accounts, instance]);

  const logout = async () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
    if (instance.getActiveAccount()) {
      await instance.logoutRedirect();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loginUser,
        loginWithMicrosoft,
        loginWithInjectedCredentials,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
