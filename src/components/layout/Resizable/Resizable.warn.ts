import { isDev } from "@/utils/env";

const warned = new Set<string>();

/** Dev-only `console.warn`, deduplicated by message for the page's lifetime. */
export function warnOnce(message: string): void {
  if (!isDev() || warned.has(message)) return;
  warned.add(message);
  console.warn(`[kreativ-ui/resizable] ${message}`);
}

/** Test helper — clears the dedupe set. */
export function resetResizableWarnings(): void {
  warned.clear();
}
