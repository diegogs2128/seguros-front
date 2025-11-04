import React, { useState } from "react";

function SidebarLinkGroup({
  children,
  activecondition,
  level = 0,
  sidebarExpanded = true,
}) {
  const [open, setOpen] = useState(activecondition);

  const handleClick = () => {
    setOpen(!open);
  };

  // Nivel 0 sin sangría, del nivel 1 hacia adelante sumamos 14px por nivel
  const indent = sidebarExpanded ? (level > 0 ? level * 14 : 0) : 0;

  return (
    <li
      className={`relative mb-0.5 last:mb-0 transition-all duration-200 ${
        open ? "ease-out" : "ease-in"
      }`}
    >
      {/* Línea vertical SOLO para subniveles */}
      {sidebarExpanded && level > 0 && (
        <div
          className="pointer-events-none absolute top-2 bottom-2 w-px bg-gray-200/70 dark:bg-gray-800/60"
          style={{ left: `${indent - 8}px` }}
        />
      )}

      <div
        style={sidebarExpanded ? { paddingLeft: `${indent}px` } : undefined}
        className="relative"
      >
        {children(handleClick, open)}
      </div>
    </li>
  );
}

export default SidebarLinkGroup;
