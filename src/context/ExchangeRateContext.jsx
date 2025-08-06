import { createContext, useState, useEffect } from "react";
import ApiService from "../services/api";

export const ExchangeRateContext = createContext();

export function ExchangeRateProvider({ children }) {
  const [exchangeRate, setExchangeRate] = useState(() => {
    const stored = localStorage.getItem("exchangeRate");
    return stored ? JSON.parse(stored) : null;
  });

  const fetchRate = async () => {
    try {
      const res = await ApiService.get("/TipoCambio/Obtener");
      const rateData = res.data || res;
      setExchangeRate(rateData);
      localStorage.setItem("exchangeRate", JSON.stringify(rateData));
    } catch (err) {
      console.error("Error fetching exchange rate", err);
    }
  };

  useEffect(() => {
    if (!exchangeRate) {
      fetchRate();
    }
  }, [exchangeRate]);

  return (
    <ExchangeRateContext.Provider value={{ exchangeRate, refresh: fetchRate }}>
      {children}
    </ExchangeRateContext.Provider>
  );
}

