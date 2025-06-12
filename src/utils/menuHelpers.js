export function buildMenuTree(items) {
  const map = {};
  const roots = [];
  items.forEach((item) => {
    map[item.idOpcion] = { ...item, children: [] };
  });

  items.forEach((item) => {
    if (item.idPadre) {
      if (map[item.idPadre]) {
        map[item.idPadre].children.push(map[item.idOpcion]);
      }
    } else {
      roots.push(map[item.idOpcion]);
    }
  });
  const sortByOrder = (arr) =>
    arr
      .sort((a, b) => (a.orden || 0) - (b.orden || 0))
      .forEach((node) => {
        if (node.children.length) sortByOrder(node.children);
      });
  sortByOrder(roots);

  return roots;
}
