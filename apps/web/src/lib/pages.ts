const WINDOW = 2;

/**
 * Page numbers to show: the first, the last, and a window around the current one, with a
 * gap for each run of hidden pages. A gap never hides a single page; that page is shown.
 */
export function pageItems(page: number, pages: number): (number | "gap")[] {
  const shown = (p: number) => p === 1 || p === pages || Math.abs(p - page) <= WINDOW;
  const items: (number | "gap")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (shown(p) || (shown(p - 1) && shown(p + 1))) items.push(p);
    else if (items.at(-1) !== "gap") items.push("gap");
  }
  return items;
}
