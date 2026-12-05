import {
  bundledLanguages,
  createHighlighter,
  type BundledLanguage,
  type BundledTheme,
  type Highlighter,
  type ShikiTransformer,
} from "shiki";
import {
  KUI_SYNTAX_THEME_NAME,
  kuiSyntaxTheme,
} from "./SyntaxHighlighter.tokens";
import type { SyntaxLanguage, SyntaxTheme } from "./SyntaxHighlighter.types";

/**
 * Default: colors come from the `syntax*` semantic tokens in your theme.
 * Pass a Shiki theme name (or `{ light, dark }`) to the `theme` prop to opt out.
 */
export const DEFAULT_SYNTAX_THEME = KUI_SYNTAX_THEME_NAME;

export interface HighlightOptions {
  code: string;
  language: SyntaxLanguage;
  theme: SyntaxTheme;
  /** One entry per line (index 0 = line 1). Empty string = no class. */
  lineClasses: string[];
}

/** Drop a single trailing newline so it doesn't render as an empty last line. */
export const normalizeCode = (code: string) => code.replace(/\n$/, "");

// One highlighter for the whole app, created on first use. Themes and
// languages are loaded on demand, so unused ones never hit the bundle's hot path.
let highlighterPromise: Promise<Highlighter> | null = null;
const getHighlighter = () =>
  (highlighterPromise ??= createHighlighter({ themes: [], langs: [] }));

// Small result cache so remounts (collapse toggle, route changes) don't flash
// the plain fallback again.
const CACHE_LIMIT = 64;
const cache = new Map<string, string>();

export const cacheKey = (o: HighlightOptions) =>
  JSON.stringify([o.language, o.theme, o.lineClasses.join("|"), o.code]);

export const readCache = (key: string) => cache.get(key);

function writeCache(key: string, html: string) {
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, html);
}

export async function highlight(o: HighlightOptions): Promise<string> {
  const key = cacheKey(o);
  const hit = cache.get(key);
  if (hit) return hit;

  const hl = await getHighlighter();

  const themeNames =
    typeof o.theme === "string" ? [o.theme] : [o.theme.light, o.theme.dark];
  const loadedThemes = hl.getLoadedThemes();
  await Promise.all(
    themeNames
      .filter((n) => !loadedThemes.includes(n))
      .map((n) =>
        n === KUI_SYNTAX_THEME_NAME
          ? hl.loadTheme(kuiSyntaxTheme)
          : hl.loadTheme(n as BundledTheme),
      ),
  );

  // Unknown languages (and aliases Shiki doesn't know) degrade to plain text.
  const lang: BundledLanguage | "text" =
    o.language === "text" || !(o.language in bundledLanguages)
      ? "text"
      : (o.language as BundledLanguage);
  if (lang !== "text" && !hl.getLoadedLanguages().includes(lang)) {
    await hl.loadLanguage(lang);
  }

  const transformers: ShikiTransformer[] = [
    {
      line(node, line) {
        node.properties["data-line"] = line;

        const cls = o.lineClasses[line - 1];

        if (cls) {
          this.addClassToHast(node, cls);
        }
      },
    },
  ];

  const html =
    typeof o.theme === "string"
      ? hl.codeToHtml(o.code, { lang, theme: o.theme, transformers })
      : hl.codeToHtml(o.code, {
          lang,
          themes: { light: o.theme.light, dark: o.theme.dark },
          defaultColor: false, // emit --shiki-light / --shiki-dark only; CSS picks one
          transformers,
        });

  writeCache(key, html);
  return html;
}
