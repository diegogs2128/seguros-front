import { iconMap } from "/iconMap";

export function renderIcon(nombreIcono, className = "w-5 h-5 mr-2") {
  const Icon = iconMap[nombreIcono];
  return Icon ? <Icon className={className} /> : null;
}
