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

  const indent = sidebarExpanded ? 16 + level * 16 : 0;

  return (
    <li className="relative mb-0.5 last:mb-0">
      <div
        className={
          sidebarExpanded && level > 0
            ? "pointer-events-none absolute left-0 top-3 bottom-3 w-px bg-gray-200/80 dark:bg-gray-700/60"
            : "hidden"
        }
        style={{ marginLeft: `${indent - 16}px` }}
      />
      <div style={sidebarExpanded ? { paddingLeft: `${indent}px` } : undefined}>
        {children(handleClick, open)}
      </div>
    </li>
  );
}

export default SidebarLinkGroup;
