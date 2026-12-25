import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

import type {
  DesignTokens,
  SemanticTokens,
} from "@splenddev/kreativ-core/types";

import { getKuiTwMergeGroups } from "@/theme/twm-merge-config";

export function createKuiTwMerge(
  tokens: DesignTokens,
  semanticTokens: SemanticTokens,
) {
  const { groups, animates } = getKuiTwMergeGroups(tokens, semanticTokens);

  const twMerge = extendTailwindMerge({
    extend: {
      theme: {
        color: groups.colors,
        spacing: groups.spacing,
        radius: groups.borderRadius,
      },
      classGroups: {
        "font-size": [{ text: groups.fontSize }],
        "font-weight": [{ font: groups.fontWeight }],
        "font-family": [{ font: groups.fontFamily }],
        leading: [{ leading: groups.lineHeight }],
        tracking: [{ tracking: groups.letterSpacing }],
        animate: [{ animate: animates }],
      },
    },
  });

  return (...inputs: ClassValue[]) => twMerge(clsx(inputs));
}
