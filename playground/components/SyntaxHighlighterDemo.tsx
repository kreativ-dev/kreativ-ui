"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Container, SyntaxHighlighter } from "@/components";
import { Playground } from "./shared/Playground";
import { Chip } from "./shared/Chip";
import { getAttrs } from "./shared/getAttributes";

const LANGUAGES = [
  "tsx",
  "typescript",
  "jsx",
  "javascript",
  "python",
  "css",
  "bash",
  "json",
  "text",
] as const;

const THEMES = [
  "kui",
  "github-dark",
  "github-light",
  "one-dark-pro",
  "vitesse-dark",
  "vitesse-light",
] as const;

const DEFAULT_CODE = `// A tiny reducer
function reducer(state: number, action: { type: string }): number {
  switch (action.type) {
    case "increment":
      return state + 1;
    case "decrement":
      return state - 1;
    default:
      return state;
  }
}`;

export function SyntaxHighlighterDemo() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [language, setLanguage] = useState<string>("tsx");
  const [theme, setTheme] = useState<string>("kui");
  const [highlightSecondLine, setHighlightSecondLine] = useState(true);

  const reset = () => {
    setCode(DEFAULT_CODE);
    setLanguage("tsx");
    setTheme("kui");
    setHighlightSecondLine(true);
  };

  const codeSnippet = useMemo(() => {
    const props = [
      `code={${JSON.stringify(code)}}`,
      `language="${language}"`,
      theme === "kui" ? "" : `theme="${theme}"`,
      highlightSecondLine
        ? `getLineClassName={(line) => (line === 2 ? "bg-kui-brand/10" : undefined)}`
        : "",
    ].filter(Boolean);

    return [
      `import { SyntaxHighlighter } from "@/components";`,
      ``,
      `<SyntaxHighlighter`,
      ...props.map((p) => `  ${p}`),
      `/>`,
    ].join("\n");
  }, [code, language, theme, highlightSecondLine]);

  const preview = (
    <div className="rounded-lg border border-kui-border bg-kui-surface-sunken px-4 py-3">
      <SyntaxHighlighter
        code={code}
        language={language}
        theme={theme === "kui" ? undefined : theme}
        getLineClassName={
          highlightSecondLine
            ? (line) => (line === 2 ? "bg-kui-brand/10" : undefined)
            : undefined
        }
      />
    </div>
  );

  const controls = (
    <Container>
      <div className="space-y-5">
        {/* Content */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Content</p>
            <p className="text-xs text-kui-text-muted">
              The source code and the language Shiki uses to tokenize it.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-kui-text">Code</label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={10}
              spellCheck={false}
              className="w-full resize-y rounded-md border border-kui-border bg-kui-surface px-3 py-2 font-mono text-xs text-kui-text outline-none focus:border-kui-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-kui-text">
              Language
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((value) => (
                <Chip
                  key={value}
                  active={language === value}
                  onClick={() => setLanguage(value)}
                >
                  {value}
                </Chip>
              ))}
            </div>
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Appearance */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Appearance</p>
            <p className="text-xs text-kui-text-muted">
              <span className="font-mono">kui</span> uses your theme&rsquo;s
              syntax tokens; Shiki names opt out.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {THEMES.map((value) => (
              <Chip
                key={value}
                active={theme === value}
                onClick={() => setTheme(value)}
              >
                {value}
              </Chip>
            ))}
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Composition hook */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Composition</p>
            <p className="text-xs text-kui-text-muted">
              <span className="font-mono">getLineClassName</span> is how
              CodeBlock tags lines — not a visual feature of SyntaxHighlighter
              itself.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Chip
              active={highlightSecondLine}
              onClick={() => setHighlightSecondLine((v) => !v)}
            >
              highlight line 2
            </Chip>
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        <button
          type="button"
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-kui-border px-3 py-2 text-xs text-kui-text-muted transition-colors hover:border-kui-brand hover:text-kui-brand"
        >
          <RotateCcw className="size-3.5" />
          Reset configuration
        </button>
      </div>
    </Container>
  );

  return (
    <Playground
      title="SyntaxHighlighter"
      description="A low-level token renderer used by CodeBlock. Renders no chrome — no header, no copy button, no background. You supply the container."
      controls={controls}
      preview={preview}
      code={codeSnippet}
      attributeSelector=".kui-syntax"
      getAttributes={(el) =>
        getAttrs(
          el,
          ["data-highlighted", "data-dual"],
          ["id", "aria-invalid", "aria-describedby"],
          undefined,
          ["font-family", "font-size", "line-height", "color"],
        )
      }
    />
  );
}
