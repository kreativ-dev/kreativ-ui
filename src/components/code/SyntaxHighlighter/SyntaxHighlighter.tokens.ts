import type { ThemeRegistration } from "shiki";

/**
 * The semantic color tokens SyntaxHighlighter (and CodeBlock) read.
 *
 * Define these in your theme's semantic tokens to restyle all highlighted code.
 * Each takes the usual light/dark shape and may reference primitives or other
 * semantic tokens:
 *
 * ```ts
 * syntaxKeyword: defineSemanticToken({
 *   light: "{colors.violet.600}",
 *   dark: "{colors.violet.300}",
 * }),
 * ```
 *
 * A token you don't define falls back to the surrounding text color, so a
 * from-scratch theme degrades to uncolored code rather than breaking.
 */
export const SYNTAX_TOKEN_NAMES = [
  "syntaxComment",
  "syntaxKeyword",
  "syntaxString",
  "syntaxNumber",
  "syntaxFunction",
  "syntaxVariable",
  "syntaxType",
  "syntaxOperator",
  "syntaxPunctuation",
  "syntaxProperty",
  "syntaxConstant",
  "syntaxTag",
  "syntaxAttribute",
] as const;

export type SyntaxTokenName = (typeof SYNTAX_TOKEN_NAMES)[number];

/**
 * CSS variable prefix your theme emits for semantic color tokens.
 * `syntaxComment` -> `var(--kui-syntax-comment)`.
 * Change this one constant if the emitted names differ.
 */
const CSS_VAR_PREFIX = "--kui-colors-";

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** `var(--kui-syntax-comment, currentColor)`: the fallback keeps undefined tokens readable. */
const syntaxVar = (token: SyntaxTokenName) =>
  `rgb(var(${CSS_VAR_PREFIX}${kebab(token)}, currentColor))`;

/** Name used to select the token-driven theme in `SyntaxHighlighter`'s `theme` prop. */
export const KUI_SYNTAX_THEME_NAME = "kui";

/**
 * Shiki theme whose colors are the semantic syntax tokens above.
 * Light/dark switching happens in CSS (each token has both values), so one
 * highlight pass serves both modes and token changes never re-highlight.
 */
export const kuiSyntaxTheme: ThemeRegistration = {
  name: KUI_SYNTAX_THEME_NAME,
  // type: "css", // colors are CSS values, not hex
  colors: {
    "editor.foreground": "inherit",
    "editor.background": "transparent",
  },
  settings: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: syntaxVar("syntaxComment"), fontStyle: "italic" },
    },
    {
      scope: ["keyword", "storage", "storage.type", "storage.modifier"],
      settings: { foreground: syntaxVar("syntaxKeyword") },
    },
    {
      scope: ["string", "string.regexp"],
      settings: { foreground: syntaxVar("syntaxString") },
    },
    {
      scope: ["constant.numeric"],
      settings: { foreground: syntaxVar("syntaxNumber") },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: syntaxVar("syntaxFunction") },
    },
    {
      scope: ["variable", "variable.parameter"],
      settings: { foreground: syntaxVar("syntaxVariable") },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
      ],
      settings: { foreground: syntaxVar("syntaxType") },
    },
    {
      scope: ["keyword.operator"],
      settings: { foreground: syntaxVar("syntaxOperator") },
    },
    {
      scope: ["punctuation", "meta.brace"],
      settings: { foreground: syntaxVar("syntaxPunctuation") },
    },
    {
      scope: [
        "variable.other.property",
        "support.type.property-name",
        "meta.object-literal.key",
      ],
      settings: { foreground: syntaxVar("syntaxProperty") },
    },
    {
      scope: [
        "constant.language",
        "variable.other.constant",
        "support.constant",
      ],
      settings: { foreground: syntaxVar("syntaxConstant") },
    },
    {
      scope: ["entity.name.tag"],
      settings: { foreground: syntaxVar("syntaxTag") },
    },
    {
      scope: ["entity.other.attribute-name"],
      settings: { foreground: syntaxVar("syntaxAttribute") },
    },
  ],
};
