import React, { useState, useEffect, useRef, useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { buildMenuTree } from "../utils/menuHelpers";
import SidebarLinkGroup from "./SidebarLinkGroup";
import { MenuContext } from "../context/MenuContext";
import { iconMap } from "../utils/iconMap";
import { AuthContext } from "../context/AuthContext";
import logo from "./../../src/images/logo-app.png";

function Sidebar({ sidebarOpen, setSidebarOpen, variant = "default" }) {
  const location = useLocation();
  const { pathname } = location;
  const { user } = useContext(AuthContext);
  const trigger = useRef(null);
  const sidebar = useRef(null);

  const { menu } = useContext(MenuContext);
  const menuTree = buildMenuTree(menu);

  const getInitialExpanded = () => {
    const saved = localStorage.getItem("sidebar-expanded");
    if (saved !== null) return saved === "true";
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(min-width: 1024px)").matches;
    }
    return false;
  };

  const [sidebarExpanded, setSidebarExpanded] = useState(getInitialExpanded);

  const getIconSize = (level) => (level === 0 ? "w-5 h-5" : "w-4 h-4");

  function renderIcon(nombreIcono, className = "w-5 h-5") {
    const Icon = iconMap[nombreIcono];
    return Icon ? (
      <Icon
        className={`${className} transition-transform duration-200 group-hover:scale-110`}
      />
    ) : null;
  }

  const getItemTextClasses = (level) => {
    if (level === 0) return "text-[15px] font-semibold";
    if (level === 1) return "text-sm font-medium";
    return "text-sm";
  };

  const isNodeActive = (node) => {
    if (node.ruta && pathname.startsWith(node.ruta)) {
      return true;
    }
    if (!node.children) return false;
    return node.children.some((child) => isNodeActive(child));
  };

  // 🔹 Helper para sangría: nivel 0 = 0, niveles siguientes = 14px * nivel
  const getIndent = (level) => (level > 0 ? level * 14 : 0);

  function renderMenuNode(node, level = 0) {
    const hasChildren = node.children && node.children.length > 0;
    const groupActive = isNodeActive(node);

    if (hasChildren) {
      return (
        <SidebarLinkGroup
          key={node.opcionId}
          activecondition={groupActive}
          level={level}
          sidebarExpanded={sidebarExpanded}
        >
          {(handleClick, open) => (
            <>
              <button
                type="button"
                className={`group flex w-full items-center rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  sidebarExpanded ? "justify-between" : "justify-center"
                } ${
                  groupActive
                    ? "bg-violet-100 text-violet-700 shadow-inner dark:bg-violet-900/40 dark:text-violet-100"
                    : "text-gray-600 hover:bg-violet-50 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-gray-800/60"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick();
                  setSidebarOpen(true);
                }}
                aria-expanded={open}
              >
                <span
                  className={`flex min-w-0 items-center gap-3 ${
                    sidebarExpanded ? "" : "justify-center"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center text-lg ${
                      groupActive
                        ? "text-violet-700 dark:text-violet-100"
                        : "text-gray-400 dark:text-gray-500"
                    }`}
                  >
                    {renderIcon(node.icono, getIconSize(level))}
                  </span>
                  <span
                    className={
                      sidebarExpanded
                        ? `truncate ${getItemTextClasses(level)}`
                        : "hidden"
                    }
                  >
                    {node.nombre}
                  </span>
                </span>
                <span
                  className={`${
                    sidebarExpanded
                      ? "ml-2 flex h-5 w-5 items-center justify-center"
                      : "hidden"
                  } text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
                    open ? "rotate-180" : ""
                  }`}
                >
                  <svg className="h-3 w-3" viewBox="0 0 12 12">
                    <path d="M5.9 11.4.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                  </svg>
                </span>
              </button>

              {/* 🔹 Aquí quitamos pl-4/pl-5 para evitar doble sangría */}
              <div
                className={`overflow-hidden transition-all duration-200 ${
                  open && sidebarExpanded
                    ? "mt-1 max-h-[800px] opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <ul className="space-y-1.5 border-l border-gray-100 dark:border-gray-800">
                  {node.children.map((child) =>
                    renderMenuNode(child, level + 1)
                  )}
                </ul>
              </div>
            </>
          )}
        </SidebarLinkGroup>
      );
    }

    // 🔹 Sangría solo para niveles > 0
    const indent = sidebarExpanded ? getIndent(level) : 0;
    const indentStyle = sidebarExpanded ? { paddingLeft: `${indent}px` } : undefined;
    const textClasses = getItemTextClasses(level);

    return (
      <li key={node.opcionId} className="mb-0.5 last:mb-0">
        <div style={indentStyle}>
          <NavLink end to={node.ruta} className="block">
            {({ isActive }) => (
              <div
                className={`group flex items-center rounded-md px-3 py-2 text-sm transition-all duration-150 ${
                  sidebarExpanded ? "gap-3 justify-start" : "justify-center"
                } ${
                  isActive
                    ? "bg-violet-100 text-violet-700 shadow-inner dark:bg-violet-900/40 dark:text-violet-100"
                    : "text-gray-600 hover:bg-violet-50 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-gray-800/60"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center text-lg ${
                    isActive
                      ? "text-violet-700 dark:text-violet-100"
                      : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {renderIcon(node.icono, getIconSize(level))}
                </span>
                <span
                  className={
                    sidebarExpanded ? `truncate ${textClasses}` : "hidden"
                  }
                >
                  {node.nombre}
                </span>
              </div>
            )}
          </NavLink>
        </div>
      </li>
    );
  }

  // Cerrar sidebar al hacer click fuera (mobile)
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [sidebarOpen, setSidebarOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [sidebarOpen, setSidebarOpen]);

  // Persistir expansión
  useEffect(() => {
    localStorage.setItem("sidebar-expanded", String(sidebarExpanded));
    document.body.classList.toggle("sidebar-expanded", sidebarExpanded);
  }, [sidebarExpanded]);

  const sidebarWidth = sidebarExpanded ? "lg:w-64 2xl:w-64" : "lg:w-20 2xl:w-20";

  const sidebarBgClasses =
    variant === "v2"
      ? "bg-white border-r border-gray-200 dark:bg-gray-900 dark:border-gray-800"
      : "bg-white/95 backdrop-blur-md border-r border-gray-200 shadow-md dark:bg-gray-900/90 dark:border-gray-800";

  return (
    <div className="min-w-fit">
      {/* Overlay mobile */}
      <div
        className={`fixed inset-0 z-40 bg-gray-900/30 transition-opacity duration-200 lg:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        className={`no-scrollbar absolute left-0 top-0 z-50 flex h-[100dvh] w-64 shrink-0 translate-x-0 flex-col overflow-y-auto p-4 transition-all duration-200 ease-in-out lg:static lg:left-auto lg:top-auto lg:flex ${sidebarWidth} ${
          sidebarOpen ? "translate-x-0 lg:translate-x-0" : "-translate-x-64 lg:-translate-x-64"
        } ${sidebarBgClasses}`}
      >
        {/* Header / logo */}
        <div className="mb-6 flex items-center justify-between px-1">
          <NavLink end to="/" className="flex items-center gap-3">
            <img src={logo} alt="Logo" className="h-9 w-auto" />
            {sidebarExpanded && (
              <span className="hidden text-lg font-bold tracking-tight text-gray-800 lg:inline dark:text-white">
                MegaCorredores
              </span>
            )}
          </NavLink>

          {/* Botón cerrar (mobile) */}
          <button
            ref={trigger}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
          >
            <span className="sr-only">Cerrar sidebar</span>
            <svg className="h-6 w-6" viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Usuario */}
        <div className="mb-3 px-1">
          {sidebarExpanded && (
            <p className="truncate text-[13px] font-medium text-gray-400 dark:text-gray-500">
              {user?.email ?? ""}
            </p>
          )}
        </div>

        {/* Menú */}
        <div className="space-y-6">
          <div>
            <ul className="mt-1 space-y-1.5">
              {menuTree.map((node) => renderMenuNode(node))}
            </ul>
          </div>
        </div>

        {/* Toggle expandir/colapsar (desktop) */}
        <div className="mt-auto hidden justify-end pt-4 lg:flex 2xl:hidden">
          <div className="w-12 pl-4 pr-3 py-2">
            <button
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition-colors hover:border-violet-300 hover:text-violet-500 dark:border-gray-700 dark:text-gray-500 dark:hover:border-violet-500 dark:hover:text-violet-400"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
            >
              <span className="sr-only">Expandir / colapsar sidebar</span>
              <svg
                className={`h-4 w-4 shrink-0 fill-current ${
                  sidebarExpanded ? "rotate-180" : ""
                }`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
              >
                <path d="M15 16a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1ZM8.586 7H1a1 1 0 1 0 0 2h7.586l-2.793 2.793a1 1 0 1 0 1.414 1.414l4.5-4.5A.997.997 0 0 0 12 8.01M11.924 7.617a.997.997 0 0 0-.217-.324l-4.5-4.5a1 1 0 0 0-1.414 1.414L8.586 7M12 7.99a.996.996 0 0 0-.076-.373Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
