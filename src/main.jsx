import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import ThemeProvider from "./utils/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { MenuProvider } from "./context/MenuContext"; // <--- agrega esto
import { ExchangeRateProvider } from "./context/ExchangeRateContext";
import { msalConfig } from "./auth-config";
import App from "./App";

const msalInstance = new PublicClientApplication(msalConfig);

msalInstance
  .initialize()
  .then(() => {
    ReactDOM.createRoot(document.getElementById("root")).render(
      <React.StrictMode>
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
      </React.StrictMode>
    );
  })
  .catch((error) => {
    console.error("Error inicializando MSAL", error);
  });
