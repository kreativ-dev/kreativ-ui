"use client";

import { useMemo } from "react";
import { useTheme } from "@splenddev/kreativ-core";

import { createKuiTwMerge } from "@/utils/createKuiTwMerge";

export function useKuiCn() {
  const { theme } = useTheme();

  return useMemo(
    () => createKuiTwMerge(theme.tokens, theme.semanticTokens),
    [theme.tokens, theme.semanticTokens],
  );
}
