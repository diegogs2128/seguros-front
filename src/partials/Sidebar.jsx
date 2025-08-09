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

  // Arranca expandido en pantallas lg+ la primera vez
  const getInitialExpanded = () => {
    const saved = localStorage.getItem("sidebar-expanded");
    if (saved !== null) return saved === "true";
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(min-width: 1024px)").matches; // lg+
    }
    return false;
  };
  const [sidebarExpanded, setSidebarExpanded] = useState(getInitialExpanded);

  function renderIcon(nombreIcono, className = "w-5 h-5 mr-2") {
    const Icon = iconMap[nombreIcono];
    return Icon ? <Icon className={className} /> : null;
  }

  function renderMenuNode(node, level = 0) {
    const hasChildren = node.children && node.children.length > 0;
    const groupActive = node.ruta ? pathname.startsWith(node.ruta) : false;

    if (hasChildren) {
      return (
        <SidebarLinkGroup
          key={node.opcionId}
          activecondition={groupActive}
          level={level}>
          {(handleClick, open) => (
            <>
              <a
                href="#0"
                className={`block text-gray-800 dark:text-gray-100 whitespace-normal break-words transition duration-150 ${
                  groupActive
                    ? ""
                    : "hover:text-violet-600 dark:hover:text-violet-400"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick();
                  setSidebarOpen(true);
                }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="mr-2">{renderIcon(node.icono)}</span>
                    {/* label solo cuando está expandido */}
                    <span
                      className={
                        sidebarExpanded ? "text-sm font-medium" : "hidden"
                      }>
                      {node.nombre}
                    </span>
                  </div>
                  {/* chevron solo cuando está expandido */}
                  <div
                    className={`${
                      sidebarExpanded ? "flex" : "hidden"
                    } shrink-0 ml-2`}>
                    <svg
                      className={`w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500 ${
                        open ? "rotate-180" : ""
                      }`}
                      viewBox="0 0 12 12">
                      <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                    </svg>
                  </div>
                </div>
              </a>
              {/* submenús: visibles sólo si open && expandido */}
              <div>
                <ul
                  className={`mt-1 ${open && sidebarExpanded ? "" : "hidden"}`}>
                  {node.children.map((child) =>
                    renderMenuNode(child, level + 1)
                  )}
                </ul>
              </div>
            </>
          )}
        </SidebarLinkGroup>
      );
    } else {
      return (
        <li key={node.opcionId} className="mb-1 last:mb-0">
          <NavLink
            end
            to={node.ruta}
            className={({ isActive }) =>
              "whitespace-normal break-words transition duration-150 " +
              (isActive
                ? "text-violet-500"
                : "text-gray-500/90 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400")
            }>
            <span className="flex items-center gap-2">
              {renderIcon(node.icono)}
              {/* label solo cuando está expandido */}
              <span
                className={sidebarExpanded ? "text-sm font-medium" : "hidden"}>
                {node.nombre}
              </span>
            </span>
          </NavLink>
        </li>
      );
    }
  }

  // Cerrar al hacer click fuera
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

  // Persistir estado y togglear clase en <body>
  useEffect(() => {
    localStorage.setItem("sidebar-expanded", String(sidebarExpanded));
    document.body.classList.toggle("sidebar-expanded", sidebarExpanded);
  }, [sidebarExpanded]);

  // Ancho condicional por estado (sin variants custom)
  const sidebarWidth = sidebarExpanded
    ? "lg:w-64 2xl:w-64"
    : "lg:w-20 2xl:w-20";

  return (
    <div className="min-w-fit">
      {/* Overlay móvil */}
      <div
        className={`fixed inset-0 bg-gray-900/30 z-40 lg:hidden lg:z-auto transition-opacity duration-200 ${
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"></div>

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        className={`flex lg:flex flex-col absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0
          h-[100dvh] overflow-y-scroll lg:overflow-y-auto no-scrollbar w-64 ${sidebarWidth} shrink-0
          bg-gradient-to-b from-white via-gray-50 to-gray-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-950
          p-4 transition-all duration-200 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-64"}
          ${
            variant === "v2"
              ? "border-r border-gray-200 dark:border-gray-700/60"
              : "rounded-r-2xl shadow-xs"
          }`}>
        {/* Header */}
        <div className="flex justify-between mb-10 pr-3 sm:px-2">
          {/* Close button */}
          <button
            ref={trigger}
            className="lg:hidden text-gray-500 hover:text-gray-400"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}>
            <span className="sr-only">Close sidebar</span>
            <svg
              className="w-6 h-6 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" />
            </svg>
          </button>
          {/* Logo adaptable */}
          <NavLink end to="/" className="block">
            <img
              src={logo}
              alt="Logo"
              className={
                sidebarExpanded ? "w-[150px] h-auto" : "w-8 h-auto lg:w-8"
              }
            />
          </NavLink>
        </div>

        {/* Links */}
        <div className="space-y-8">
          <div>
            <h3 className="text-xs uppercase text-gray-400 dark:text-gray-500 font-semibold pl-3">
              {/* email visible cuando está expandido */}
              <span className={sidebarExpanded ? "hidden lg:block" : "hidden"}>
                {user?.email ?? ""}
              </span>
            </h3>
            <ul className="mt-3">
              {menuTree.map((node) => renderMenuNode(node))}
            </ul>
          </div>
        </div>

        {/* Expand / collapse */}
        <div className="pt-3 hidden lg:inline-flex 2xl:hidden justify-end mt-auto">
          <div className="w-12 pl-4 pr-3 py-2">
            <button
              className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}>
              <span className="sr-only">Expand / collapse sidebar</span>
              <svg
                className={`shrink-0 fill-current text-gray-400 dark:text-gray-500 ${
                  sidebarExpanded ? "rotate-180" : ""
                }`}
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16">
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
