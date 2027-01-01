const insertedClassNames = new Set<string>();
let styleEl: HTMLStyleElement | null = null;

function getStyleEl(): HTMLStyleElement | null {
  if (typeof document === "undefined") return null; 
  if (styleEl && styleEl.isConnected) return styleEl;
  styleEl = document.createElement("style");
  styleEl.setAttribute("data-kui-breakpoint-gate", "");
  document.head.appendChild(styleEl);
  return styleEl;
}

export function ensureRuleInserted(className: string, css: string): void {
  if (insertedClassNames.has(className)) return;
  const el = getStyleEl();
  if (!el) return;
  el.appendChild(document.createTextNode(css));
  insertedClassNames.add(className);
}

