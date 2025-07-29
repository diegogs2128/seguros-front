import React, { useState } from "react";

function SidebarLinkGroup({ children, activecondition, level = 0 }) {
  const [open, setOpen] = useState(activecondition);

  const handleClick = () => {
    setOpen(!open);
  };

  const paddingLeft = `${level * 10 + 12}px`;

  return (
    <li
      className={`pr-3 py-2 rounded-lg mb-0.5 last:mb-0 bg-linear-to-r ${
        activecondition &&
        "from-violet-500/[0.12] dark:from-violet-500/[0.24] to-violet-500/[0.04]"
      }`}
      style={{ paddingLeft }}
    >
      {children(handleClick, open)}
    </li>
  );
}

export default SidebarLinkGroup;
