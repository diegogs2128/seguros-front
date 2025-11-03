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

  const paddingLeft = sidebarExpanded ? `${16 + level * 20}px` : "12px";

  return (
    <li
      className={`relative mb-0.5 last:mb-0 rounded-xl transition-colors duration-150 ${
        activecondition
          ? "bg-violet-500/10 dark:bg-violet-500/20 shadow-inner"
          : "hover:bg-violet-500/5 dark:hover:bg-white/5"
      }`}
      style={{ paddingLeft }}
    >
      {children(handleClick, open)}
    </li>
  );
}

export default SidebarLinkGroup;
