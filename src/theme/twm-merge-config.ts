import type {
  DesignTokens,
  SemanticTokens,
} from "@splenddev/kreativ-core/types";

const toKebab = (s: string) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const PRIMITIVE_CATEGORIES = {
  spacing: "spacing",
  radii: "borderRadius",
  fonts: "fontFamily",
  fontSizes: "fontSize",
  fontWeights: "fontWeight",
  lineHeights: "lineHeight",
  letterSpacings: "letterSpacing",
} as const;

function collectLeafPaths(node: unknown): string[] {
  if (typeof node !== "object" || node === null) return [];
  if ("value" in node) return [];
  const out: string[] = [];
  for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
    const head = toKebab(key);
    const leaves = collectLeafPaths(child);
    if (leaves.length === 0) out.push(head);
    else for (const l of leaves) out.push(`${head}-${l}`);
  }
  return out;
}

export function getKuiTwMergeGroups(
  tokens: DesignTokens,
  semanticTokens: SemanticTokens,
) {
  const groups: Record<string, string[]> = {};
  const animates: string[] = [];

  for (const [category, twKey] of Object.entries(PRIMITIVE_CATEGORIES)) {
    const node = (tokens as Record<string, unknown>)[category];
    if (!node) continue;
    const names = collectLeafPaths(node).map((n) => `kui-${n}`);
    if (names.length) groups[twKey] = names;
  }

  const animNode = (tokens as Record<string, unknown>).animations;
  if (animNode) {
    animates.push(...collectLeafPaths(animNode).map((n) => `kui-${n}`));
  }

  const semColors = (semanticTokens as Record<string, unknown>).colors;
  if (semColors && typeof semColors === "object") {
    groups.colors = Object.keys(semColors as object).map(
      (k) => `kui-${toKebab(k)}`,
    );
  }

  return { groups, animates };
}
