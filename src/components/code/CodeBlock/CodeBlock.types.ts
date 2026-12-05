import type { HTMLAttributes, ReactNode } from "react";
import type { SyntaxLanguage, SyntaxTheme } from "../SyntaxHighlighter";

export type CodeBlockSize = "sm" | "md" | "lg";
export type CodeBlockVariant = "outline" | "filled";

/** 1-based line numbers or inclusive ranges, e.g. `[2, "5-7"]`. */
export type HighlightLines = Array<number | `${number}-${number}`>;

export interface CodeBlockRootProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onCopy"
> {
  code: string;
  language: SyntaxLanguage;
  filename?: string;
  theme?: SyntaxTheme;

  showLineNumbers?: boolean;
  highlightLines?: HighlightLines;

  onCopy?: (code: string) => void;

  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean; // default true when collapsible
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsedLines?: number; // default 8

  size?: CodeBlockSize;
  variant?: CodeBlockVariant;

  children?: ReactNode;
}

/** Flat props: Root props plus `copyable`. Passing children switches to compound mode. */
export interface CodeBlockProps extends CodeBlockRootProps {
  copyable?: boolean;
}

export interface CodeBlockContextValue {
  code: string;
  language: SyntaxLanguage;
  filename?: string;
  theme?: SyntaxTheme;
  showLineNumbers: boolean;
  highlighted: Set<number>;
  lineCount: number;
  collapsible: boolean;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  collapsedLines: number;
  copied: boolean;
  copy: () => void;
  size: CodeBlockSize;
}
