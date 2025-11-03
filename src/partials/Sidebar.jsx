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
    return Icon ? <Icon className={className} /> : null;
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
    if (!node.children) {
      return false;
    }
    return node.children.some((child) => isNodeActive(child));
  };

  function renderMenuNode(node, level = 0) {
    const hasChildren = node.children && node.children.length > 0;
    const groupActive = isNodeActive(node);

    if (hasChildren) {
      return (
        <SidebarLinkGroup
          key={node.opcionId}
          activecondition={groupActive}
          level={level}
          sidebarExpanded={sidebarExpanded}>
          {(handleClick, open) => (
            <>
              <button
                type="button"
                className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                  sidebarExpanded ? "justify-between" : "justify-center"
                } ${
                  groupActive
                    ? "bg-violet-500/10 text-violet-600 shadow-sm dark:bg-violet-500/20 dark:text-violet-100"
                    : "text-gray-600 hover:bg-violet-500/5 hover:text-violet-600 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-violet-200"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  handleClick();
                  setSidebarOpen(true);
                }}
                aria-expanded={open}>
                <span
                  className={`flex min-w-0 items-center gap-3 ${
                    sidebarExpanded ? "" : "justify-center"
                  }`}>
                  <span
                    className={`flex h-5 w-5 items-center justify-center text-lg ${
                      groupActive
                        ? "text-violet-600 dark:text-violet-100"
                        : "text-gray-400 dark:text-gray-500"
                    }`}>
                    {renderIcon(node.icono, getIconSize(level))}
                  </span>
                  <span
                    className={
                      sidebarExpanded
                        ? `truncate ${getItemTextClasses(level)}`
                        : "hidden"
                    }>
                    {node.nombre}
                  </span>
                </span>
                <span
                  className={`${
                    sidebarExpanded ? "ml-3 flex h-5 w-5 items-center justify-center" : "hidden"
                  } text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
                    open ? "rotate-180" : ""
                  }`}>
                  <svg className="w-3 h-3" viewBox="0 0 12 12">
                    <path d="M5.9 11.4.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                  </svg>
                </span>
              </button>
              <div
                className={`${
                  open && sidebarExpanded ? "mt-1" : "hidden"
                }`}>
                <ul className="space-y-1 border-l border-gray-200/70 pl-4 dark:border-gray-700/60">
                  {node.children.map((child) => renderMenuNode(child, level + 1))}
                </ul>
              </div>
            </>
          )}
        </SidebarLinkGroup>
      );
    }

    const textClasses = getItemTextClasses(level);
    const indent = sidebarExpanded ? { paddingLeft: `${16 + level * 16}px` } : undefined;

    return (
      <li key={node.opcionId} className="mb-0.5 last:mb-0">
        <div style={indent}>
          <NavLink end to={node.ruta} className="block">
            {({ isActive }) => (
              <div
                className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                  sidebarExpanded ? "gap-3 justify-start" : "justify-center"
                } ${
                  isActive
                    ? "bg-violet-500/10 text-violet-600 shadow-sm dark:bg-violet-500/20 dark:text-violet-100"
                    : "text-gray-600 hover:bg-violet-500/5 hover:text-violet-600 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-violet-200"
                }`}>
                <span
                  className={`flex h-5 w-5 items-center justify-center text-lg ${
                    isActive
                      ? "text-violet-600 dark:text-violet-100"
                      : "text-gray-400 dark:text-gray-500"
                  }`}>
                  {renderIcon(node.icono, getIconSize(level))}
                </span>
                <span className={sidebarExpanded ? `truncate ${textClasses}` : "hidden"}>
                  {node.nombre}
                </span>
              </div>
            )}
          </NavLink>
        </div>
      </li>
    );
  }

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

  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [sidebarOpen, setSidebarOpen]);

  useEffect(() => {
    localStorage.setItem("sidebar-expanded", String(sidebarExpanded));
    document.body.classList.toggle("sidebar-expanded", sidebarExpanded);
  }, [sidebarExpanded]);

  const sidebarWidth = sidebarExpanded ? "lg:w-64 2xl:w-64" : "lg:w-20 2xl:w-20";

  return (
    <div className="min-w-fit">
      <div
        className={`fixed inset-0 z-40 bg-gray-900/30 transition-opacity duration-200 lg:hidden lg:z-auto ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"></div>

      <div
        id="sidebar"
        ref={sidebar}
        className={`no-scrollbar absolute left-0 top-0 z-40 flex h-[100dvh] w-64 shrink-0 translate-x-0 flex-col overflow-y-scroll p-4 transition-all duration-200 ease-in-out lg:static lg:left-auto lg:top-auto lg:flex lg:overflow-y-auto ${sidebarWidth} ${
          sidebarOpen ? "translate-x-0" : "-translate-x-64"
        } ${
          variant === "v2"
            ? "border-r border-gray-200 bg-white dark:border-gray-700/60 dark:bg-gray-900"
            : "rounded-r-2xl bg-gradient-to-b from-white via-gray-50 to-gray-100 shadow-xs dark:from-gray-800 dark:via-gray-900 dark:to-gray-950"
        }`}>
        <div className="mb-10 flex justify-between pr-3 sm:px-2">
          <button
            ref={trigger}
            className="text-gray-500 hover:text-gray-400 lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}>
            <span className="sr-only">Close sidebar</span>
            <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
              <path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" />
            </svg>
          </button>
          <NavLink end to="/" className="block">
            <img
              src={logo}
              alt="Logo"
              className={sidebarExpanded ? "h-auto w-[150px]" : "h-auto w-8 lg:w-8"}
            />
          </NavLink>
        </div>

        <div className="space-y-8">
          <div>
            <h3 className="pl-3 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
              <span className={sidebarExpanded ? "hidden lg:block" : "hidden"}>
                {user?.email ?? ""}
              </span>
            </h3>
            <ul className="mt-3 space-y-1">
              {menuTree.map((node) => renderMenuNode(node))}
            </ul>
          </div>
        </div>

        <div className="mt-auto hidden justify-end pt-3 lg:inline-flex 2xl:hidden">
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
