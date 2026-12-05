import type { HTMLAttributes } from "react";
import type { BundledLanguage, BundledTheme } from "shiki";

export type SyntaxLanguage = BundledLanguage | "text" | (string & {});
export type SyntaxThemeName = BundledTheme | (string & {});

/** A single Shiki theme name, or a light/dark pair rendered via CSS variables. */
export type SyntaxTheme = SyntaxThemeName | { light: SyntaxThemeName; dark: SyntaxThemeName };

export interface SyntaxHighlighterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  code: string;
  language: SyntaxLanguage;
  /**
   * Which colors to use.
   * - Omitted / `"kui"`: the `syntax*` semantic tokens from your theme (recommended;
   *   light/dark follow your theme's mode automatically).
   * - A Shiki theme name, or `{ light, dark }`: use that Shiki theme instead.
   */
  theme?: SyntaxTheme;
  /**
   * Hook for composing components (CodeBlock) to tag individual lines with a
   * class. Not UI: SyntaxHighlighter itself renders no line numbers or chrome.
   */
  getLineClassName?: (line: number) => string | undefined;
}
