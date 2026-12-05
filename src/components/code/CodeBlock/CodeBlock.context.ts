import { createContext, useContext } from "react";
import type { CodeBlockContextValue, HighlightLines } from "./CodeBlock.types";

export const CodeBlockContext = createContext<CodeBlockContextValue | null>(
  null,
);

export function useCodeBlock(part: string): CodeBlockContextValue {
  const ctx = useContext(CodeBlockContext);
  if (!ctx)
    throw new Error(`<${part}> must be rendered inside <CodeBlock.Root>`);
  return ctx;
}

/** [2, "5-7"] -> Set {2, 5, 6, 7}. Malformed entries are ignored. */
export function parseHighlightLines(lines?: HighlightLines): Set<number> {
  const out = new Set<number>();
  for (const entry of lines ?? []) {
    if (typeof entry === "number") {
      out.add(entry);
      continue;
    }
    const [a, b] = entry.split("-").map(Number);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      for (let n = Math.min(a, b); n <= Math.max(a, b); n++) out.add(n);
    }
  }
  return out;
}
