import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../auth-config";
import ApiService from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { instance, accounts } = useMsal();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const initRan = useRef(false);

  // ✅ locks anti-loop
  const resolvingRef = useRef(false);
  const resolvedHomeIdRef = useRef(null);

  const buildUserFromAccount = useCallback((account) => ({
    nombres: account?.name || account?.username || "Usuario",
    email: account?.username,
    rol: account?.idTokenClaims?.roles?.[0] || "Usuario Microsoft",
  }), []);

  const loginUser = useCallback((userData, token, refreshToken) => {
    setUser(userData);

    if (token) localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));

    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
  }, []);

  const resolveAccount = useCallback(async (account) => {
    if (!account) return;

    const homeId = account.homeAccountId || account.username;

    // ✅ si ya resolviste esta cuenta, no repetir
    if (resolvedHomeIdRef.current === homeId) return;

    // ✅ evita reentradas
    if (resolvingRef.current) return;
    resolvingRef.current = true;

    setLoading(true);
    try {
      // 1) Tu sync backend si hay credenciales pendientes
      const pendingCredentials = sessionStorage.getItem("pending-login-credentials");
      if (pendingCredentials) {
        try {
          const { email, password } = JSON.parse(pendingCredentials);
          if (email && password) {
            const backendData = await ApiService.post("/auth/login", {
              email,
              contrasenia: password,
            });

            const { user: backendUser, accessToken, refreshToken } = backendData.data || {};
            if (backendUser && accessToken) {
              instance.setActiveAccount(account);
              resolvedHomeIdRef.current = homeId;
              loginUser(backendUser, accessToken, refreshToken);
              sessionStorage.removeItem("pending-login-credentials");
              return;
            }
          }
        } catch (syncError) {
          console.error("No se pudo sincronizar el inicio de sesión con el backend", syncError);
        }
      }

      // 2) Token silencioso (si falla, igual crea user básico)
      try {
        const tokenResponse = await instance.acquireTokenSilent({
          ...loginRequest,
          account,
        });

        instance.setActiveAccount(account);
        resolvedHomeIdRef.current = homeId;
        loginUser(buildUserFromAccount(account), tokenResponse.accessToken);
      } catch (error) {
        instance.setActiveAccount(account);
        resolvedHomeIdRef.current = homeId;
        loginUser(buildUserFromAccount(account));
        console.error("No se pudo obtener el token silenciosamente", error);
      }
    } finally {
      setLoading(false);
      resolvingRef.current = false;
    }
  }, [instance, loginUser, buildUserFromAccount]);

  // ✅ INIT (una sola vez, sin parpadeo)
  useEffect(() => {
    if (initRan.current) return;
    initRan.current = true;

    let cancelled = false;

    const initAuth = async () => {
      setLoading(true);

      try {
        // ✅ 0) FALLBACK INMEDIATO (dup-tab safe)
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");
        if (token && userData && !cancelled) {
          try {
            setUser(JSON.parse(userData));
            return;
          } catch {
            localStorage.removeItem("user");
          }
        }

        // ✅ 1) Si MSAL tiene cuentas en cache, setea activeAccount (NO depende de accounts del hook)
        const cachedAccounts = instance.getAllAccounts();
        if (!instance.getActiveAccount() && cachedAccounts.length > 0) {
          instance.setActiveAccount(cachedAccounts[0]);
        }

        // ✅ 2) Procesar redirect si hubiera
        const redirectResult = await instance.handleRedirectPromise();
        if (redirectResult?.account && !cancelled) {
          await resolveAccount(redirectResult.account);
          return;
        }

        // ✅ 3) Cuenta activa
        const activeAccount = instance.getActiveAccount();
        if (activeAccount && !cancelled) {
          await resolveAccount(activeAccount);
          return;
        }

        // ✅ 4) Si el hook ya tiene accounts
        if (accounts.length > 0 && !cancelled) {
          instance.setActiveAccount(accounts[0]);
          await resolveAccount(accounts[0]);
          return;
        }

        // ✅ 5) fallback final (por si el token existía pero user no)
        if (token && !cancelled) {
          setUser({ nombres: "Usuario", email: "", rol: "Usuario" });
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

  // ✅ “REFRESH/dup-tab FIX”: si luego aparecen cuentas y aún no hay user, resuelve una vez
  useEffect(() => {
    if (user) return;
    if (loading) return;

    const cachedAccounts = instance.getAllAccounts();
    const active = instance.getActiveAccount();
    const acc = active || cachedAccounts[0] || accounts[0];

    if (!acc) return;

    const homeId = acc.homeAccountId || acc.username;
    if (resolvedHomeIdRef.current === homeId) return;

    instance.setActiveAccount(acc);
    resolveAccount(acc);
  }, [accounts.length, user, loading, instance, resolveAccount, accounts]);

  const loginWithMicrosoft = async ({ email } = {}) => {
    setLoading(true);
    try {
      const activeAccount = instance.getActiveAccount();
      if (email && activeAccount?.username && activeAccount.username !== email) {
        instance.setActiveAccount(null);
        resolvedHomeIdRef.current = null;
      }

      sessionStorage.setItem("msal-login-hint", email || "");

      const loginResponse = await instance.loginPopup({
        ...loginRequest,
        loginHint: email,
        prompt: "select_account",
      });

      if (loginResponse?.account) {
        resolvedHomeIdRef.current = null;
        await resolveAccount(loginResponse.account);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const hint = sessionStorage.getItem("msal-login-hint");
    if (!hint) return;

    const match = accounts.find((acc) => acc.username === hint);
    if (match) instance.setActiveAccount(match);

    sessionStorage.removeItem("msal-login-hint");
  }, [accounts, instance]);

  const logout = async () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
    sessionStorage.removeItem("pending-login-credentials");
    resolvedHomeIdRef.current = null;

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
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
