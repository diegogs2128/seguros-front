// src/context/MenuContext.jsx
import { createContext, useState, useEffect } from "react";

export const MenuContext = createContext();

export function MenuProvider({ children }) {
  const [menu, setMenuState] = useState(() => {
    const stored = localStorage.getItem("menu");
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    if (menu && menu.length > 0) {
      localStorage.setItem("menu", JSON.stringify(menu));
    }
  }, [menu]);

  const setMenu = (newMenu) => {
    setMenuState(newMenu);
    localStorage.setItem("menu", JSON.stringify(newMenu));
  };

  return (
    <MenuContext.Provider value={{ menu, setMenu }}>
      {children}
    </MenuContext.Provider>
  );
}
