"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CodeBlock, Container } from "@/components";
import type { CodeBlockSize, CodeBlockVariant } from "@/components";
import { Playground } from "./shared/Playground";
import { Chip } from "./shared/Chip";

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

const VARIANTS: CodeBlockVariant[] = ["outline", "filled"];
const SIZES: CodeBlockSize[] = ["sm", "md", "lg"];

const DEFAULT_CODE = `import { Button } from "@/components";

export function App() {
  return (
    <Button variant="primary" onClick={() => console.log("hi")}>
      Click me
    </Button>
  );
}`;

export function CodeBlockDemo() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [language, setLanguage] = useState<string>("tsx");
  const [filename, setFilename] = useState("app.tsx");
  const [variant, setVariant] = useState<CodeBlockVariant>("outline");
  const [size, setSize] = useState<CodeBlockSize>("md");
  const [copyable, setCopyable] = useState(true);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [collapsible, setCollapsible] = useState(false);
  const [collapsedLines, setCollapsedLines] = useState(8);

  const reset = () => {
    setCode(DEFAULT_CODE);
    setLanguage("tsx");
    setFilename("app.tsx");
    setVariant("outline");
    setSize("md");
    setCopyable(true);
    setShowLineNumbers(true);
    setCollapsible(false);
    setCollapsedLines(8);
  };

  const codeSnippet = useMemo(() => {
    const props = [
      `code={${JSON.stringify(code)}}`,
      `language="${language}"`,
      filename ? `filename="${filename}"` : "",
      `variant="${variant}"`,
      `size="${size}"`,
      copyable ? "copyable" : "",
      showLineNumbers ? "showLineNumbers" : "",
      collapsible ? "collapsible" : "",
      collapsible && collapsedLines !== 8
        ? `collapsedLines={${collapsedLines}}`
        : "",
    ].filter(Boolean);

    return [
      `import { CodeBlock } from "@/components";`,
      ``,
      `<CodeBlock`,
      ...props.map((p) => `  ${p}`),
      `/>`,
    ].join("\n");
  }, [
    code,
    language,
    filename,
    variant,
    size,
    copyable,
    showLineNumbers,
    collapsible,
    collapsedLines,
  ]);

  const preview = (
    <CodeBlock
      code={code}
      language={language}
      filename={filename || undefined}
      variant={variant}
      size={size}
      copyable={copyable}
      showLineNumbers={showLineNumbers}
      collapsible={collapsible}
      collapsedLines={collapsedLines}
    />
  );

  const controls = (
    <Container>
      <div className="space-y-5">
        {/* Content */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Content</p>
            <p className="text-xs text-kui-text-muted">
              The source code and the language used for highlighting.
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
              Variant, size, and the filename shown in the header.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-kui-text">Variant</label>
            <div className="flex flex-wrap gap-2">
              {VARIANTS.map((value) => (
                <Chip
                  key={value}
                  active={variant === value}
                  onClick={() => setVariant(value)}
                >
                  {value}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-kui-text">Size</label>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((value) => (
                <Chip
                  key={value}
                  active={size === value}
                  onClick={() => setSize(value)}
                >
                  {value}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-kui-text">
              Filename
            </label>
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Leave empty to show the language instead"
              className="w-full rounded-md border border-kui-border bg-kui-surface px-3 py-2 text-sm text-kui-text outline-none focus:border-kui-brand"
            />
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Behavior */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Behavior</p>
            <p className="text-xs text-kui-text-muted">
              Toggle the copy button, line numbers, and the collapse fold.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Chip active={copyable} onClick={() => setCopyable((v) => !v)}>
              copyable
            </Chip>
            <Chip
              active={showLineNumbers}
              onClick={() => setShowLineNumbers((v) => !v)}
            >
              showLineNumbers
            </Chip>
            <Chip
              active={collapsible}
              onClick={() => setCollapsible((v) => !v)}
            >
              collapsible
            </Chip>
          </div>

          {collapsible && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-kui-text">
                Collapsed lines: {collapsedLines}
              </label>
              <input
                type="range"
                min={2}
                max={20}
                value={collapsedLines}
                onChange={(e) => setCollapsedLines(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}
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
      title="CodeBlock"
      description="A syntax-highlighted code panel with an optional header, filename, copy button, line numbers, and collapse fold."
      controls={controls}
      preview={preview}
      code={codeSnippet}
    />
  );
}
