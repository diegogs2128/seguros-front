import { createContext, useState, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../auth-config";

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

  useEffect(() => {
    const activeAccount = instance.getActiveAccount();
    if (activeAccount) {
      setUser(buildUserFromAccount(activeAccount));
      setLoading(false);
      return;
    }

    if (accounts.length > 0) {
      instance.setActiveAccount(accounts[0]);
      setUser(buildUserFromAccount(accounts[0]));
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, [accounts, instance]);

  const loginWithMicrosoft = async ({ email } = {}) => {
    setLoading(true);
    try {
      const activeAccount = instance.getActiveAccount();
      if (email && activeAccount?.username !== email) {
        instance.setActiveAccount(null);
      }

      const loginResponse = await instance.loginPopup({
        ...loginRequest,
        loginHint: email,
        prompt: "login",
      });
      instance.setActiveAccount(loginResponse.account);
      const tokenResponse = await instance.acquireTokenSilent({
        ...loginRequest,
        account: loginResponse.account,
      });

      loginUser(buildUserFromAccount(loginResponse.account), tokenResponse.accessToken);
    } finally {
      setLoading(false);
    }
  };

  const loginUser = (userData, token, refreshToken) => {
    setUser(userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }
  };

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
      value={{ user, loginUser, loginWithMicrosoft, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}
