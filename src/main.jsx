import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import ThemeProvider from "./utils/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { MenuProvider } from "./context/MenuContext"; // <--- agrega esto
import { ExchangeRateProvider } from "./context/ExchangeRateContext";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Router basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <AuthProvider>
          <MenuProvider>
            <ExchangeRateProvider>
              <App />
            </ExchangeRateProvider>
          </MenuProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  </React.StrictMode>
);
