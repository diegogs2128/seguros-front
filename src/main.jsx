import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import {
  PublicClientApplication,
  EventType,
} from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";

import ThemeProvider from "./utils/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { MenuProvider } from "./context/MenuContext";
import { msalConfig } from "./auth-config";
import App from "./App";

const msalInstance = new PublicClientApplication(msalConfig);

async function bootstrap() {
  try {
    await msalInstance.initialize();

    // ✅ CLAVE: sincroniza cambios de cuenta entre tabs/duplicados
    msalInstance.enableAccountStorageEvents();

    // ✅ Procesa redirect response (si existiera en algún flujo)
    const redirectResult = await msalInstance.handleRedirectPromise();
    if (redirectResult?.account) {
      msalInstance.setActiveAccount(redirectResult.account);
    }

    // ✅ Si hay cuentas cacheadas, fija una como activa (muy importante al duplicar)
    const accounts = msalInstance.getAllAccounts();
    if (!msalInstance.getActiveAccount() && accounts.length > 0) {
      msalInstance.setActiveAccount(accounts[0]);
    }

    // ✅ En login success, set active account
    msalInstance.addEventCallback((event) => {
      if (event.eventType === EventType.LOGIN_SUCCESS && event.payload?.account) {
        msalInstance.setActiveAccount(event.payload.account);
      }
    });

    const rootEl = document.getElementById("root");
    if (!rootEl) throw new Error("No se encontró el elemento #root");

    ReactDOM.createRoot(rootEl).render(
      <MsalProvider instance={msalInstance}>
        <Router basename={import.meta.env.BASE_URL}>
          <ThemeProvider>
            <AuthProvider>
              <MenuProvider>
                <App />
              </MenuProvider>
            </AuthProvider>
          </ThemeProvider>
        </Router>
      </MsalProvider>
    );
  } catch (error) {
    console.error("Error inicializando MSAL", error);
  }
}

bootstrap();
