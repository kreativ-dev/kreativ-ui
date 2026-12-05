"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
} from "react";
import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { useTheme } from "@splenddev/kreativ-core";
import { useTypography } from "@splenddev/kreativ-core/hooks";
import { createComponent, KuiMeta } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { useControllableState } from "@/hooks";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { SyntaxHighlighter, normalizeCode } from "../SyntaxHighlighter";
import {
  CodeBlockContext,
  parseHighlightLines,
  useCodeBlock,
} from "./CodeBlock.context";
import type { CodeBlockProps, CodeBlockRootProps } from "./CodeBlock.types";
import { Button } from "@/components/action";

const COPIED_MS = 2000;

const rootKui = {
  role: "display",
  skeleton: "rect",
  video: {
    id: "codeBlock",
    safe: false,
    acceptsChildren: true,
    motionGated: false,
    controlled: [],
  },
  editableProps: [
    { prop: "variant", group: "Appearance", label: "Variant" },
    { prop: "size", group: "Appearance", label: "Size" },
    { prop: "filename", group: "Content", label: "Filename" },
    { prop: "showLineNumbers", group: "Content", label: "Line numbers" },
  ],
} as KuiMeta;

const CodeBlockRoot = createComponent<CodeBlockRootProps, HTMLDivElement>({
  displayName: "CodeBlock.Root",
  __kui: rootKui,
  render: (
    {
      code,
      language,
      filename,
      theme: syntaxTheme,
      showLineNumbers = false,
      highlightLines,
      onCopy,
      collapsible = false,
      collapsed,
      defaultCollapsed = true,
      onCollapsedChange,
      collapsedLines = 8,
      size = "md",
      variant = "outline",
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const source = normalizeCode(code);

    const [isCollapsed, setCollapsed] = useControllableState({
      value: collapsed,
      defaultValue: defaultCollapsed,
      onChange: onCollapsedChange,
    });

    const [copied, setCopied] = useState(false);
    const timer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const copy = useCallback(async () => {
      try {
        await navigator.clipboard.writeText(source);
      } catch {
        return;
      }
      onCopy?.(source);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    }, [source, onCopy]);

    const highlighted = useMemo(
      () => parseHighlightLines(highlightLines),
      [highlightLines],
    );

    const value = useMemo(
      () => ({
        code: source,
        language,
        filename,
        theme: syntaxTheme,
        showLineNumbers,
        highlighted,
        lineCount: source.split("\n").length,
        collapsible,
        collapsed: isCollapsed,
        setCollapsed,
        collapsedLines,
        copied,
        copy,
        size,
      }),
      [
        source,
        language,
        filename,
        syntaxTheme,
        showLineNumbers,
        highlighted,
        collapsible,
        isCollapsed,
        setCollapsed,
        collapsedLines,
        copied,
        copy,
        size,
      ],
    );

    return (
      <CodeBlockContext.Provider value={value}>
        <div
          ref={ref}
          className={cn(
            resolveRecipe(
              theme.recipes.CodeBlock,
              { variant, size },
              ` ${className}`,
            ),
          )}
          {...rest}
        >
          {children}
        </div>
      </CodeBlockContext.Provider>
    );
  },
});

const CodeBlockHeader = createComponent<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>({
  displayName: "CodeBlock.Header",
  __kui: { groupSlot: "CodeBlock" },
  render: ({ className, ...rest }, ref) => {
    const { theme } = useTheme();
    return (
      <div
        ref={ref}
        className={cn(
          resolveRecipe(theme.recipes.CodeBlockHeader, {}),
          className,
        )}
        {...rest}
      />
    );
  },
});

const CodeBlockFilename = createComponent<
  HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
>({
  displayName: "CodeBlock.Filename",
  __kui: { groupSlot: "CodeBlock" },
  render: ({ className, children, ...rest }, ref) => {
    const { filename, language } = useCodeBlock("CodeBlock.Filename");
    const label = children ?? filename ?? language; // no filename: show the language
    return (
      <span
        ref={ref}
        className={cn("truncate font-medium", className)}
        {...rest}
      >
        {label}
      </span>
    );
  },
});

const CodeBlockCopyButton = createComponent<
  Omit<HTMLAttributes<HTMLButtonElement>, "color">,
  HTMLButtonElement
>({
  displayName: "CodeBlock.CopyButton",
  __kui: { groupSlot: "CodeBlock" },
  render: ({ className, onClick, ...rest }, ref) => {
    const { copied, copy } = useCodeBlock("CodeBlock.CopyButton");
    const Icon = copied ? Check : Copy;
    return (
      <>
        <Button
          ref={ref}
          variant="ghost"
          size="sm"
          iconOnly
          type="button"
          aria-label={copied ? "Copied" : "Copy code"}
          className={cn("ml-auto", className)}
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(e);
            if (!e.defaultPrevented) copy();
          }}
          {...rest}
        >
          <Icon size={14} aria-hidden />
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Copied to clipboard" : ""}
        </span>
      </>
    );
  },
});

const CodeBlockContent = createComponent<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>({
  displayName: "CodeBlock.Content",
  __kui: { groupSlot: "CodeBlock" },
  render: ({ className, style, ...rest }, ref) => {
    const { theme } = useTheme();
    const ctx = useCodeBlock("CodeBlock.Content");
    const typo = useTypography(ctx.size === "sm" ? "mono" : "monoLarge");

    // Only collapse when there's actually something to hide.
    const canCollapse = ctx.collapsible && ctx.lineCount > ctx.collapsedLines;
    const clipped = canCollapse && ctx.collapsed;

    return (
      <Fragment>
        <div
          ref={ref}
          className={cn(
            resolveRecipe(theme.recipes.CodeBlockContent, {}, ""),
            className,
          )}
          data-collapsed={clipped ? "" : undefined}
          style={{
            ...typo,
            ...style,
            ...(clipped
              ? {
                  maxHeight: `calc(${ctx.collapsedLines} * 1lh + 2 * var(--kui-code-pad))`,
                }
              : null),
          }}
          {...rest}
        >
          <SyntaxHighlighter
            code={ctx.code}
            language={ctx.language}
            theme={ctx.theme}
            style={typo}
            className="kui-code-lines py-(--kui-code-pad) "
            data-line-numbers={ctx.showLineNumbers ? "" : undefined}
            getLineClassName={(line) =>
              ctx.highlighted.has(line) ? "kui-line-highlighted" : undefined
            }
          />
          {clipped && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-kui-surface-sunken to-transparent"
            />
          )}
        </div>

        {canCollapse && (
          <div className="flex justify-center border-t border-kui-border py-1">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              aria-expanded={!ctx.collapsed}
              onClick={() => ctx.setCollapsed(!ctx.collapsed)}
            >
              {ctx.collapsed ? (
                <>
                  <ChevronDown size={14} aria-hidden /> Show all {ctx.lineCount}{" "}
                  lines
                </>
              ) : (
                <>
                  <ChevronUp size={14} aria-hidden /> Show less
                </>
              )}
            </Button>
          </div>
        )}
      </Fragment>
    );
  },
});

const CodeBlockFlat = createComponent<CodeBlockProps, HTMLDivElement>({
  displayName: "CodeBlock",
  __kui: rootKui,
  // Flat props are sugar over the compound tree; passing children opts out of the defaults.
  render: ({ children, copyable = false, ...rest }, ref) => (
    <CodeBlockRoot ref={ref} {...rest}>
      {children ?? (
        <>
          {(rest.filename || copyable) && (
            <CodeBlockHeader>
              <CodeBlockFilename />
              {copyable && <CodeBlockCopyButton />}
            </CodeBlockHeader>
          )}
          <CodeBlockContent />
        </>
      )}
    </CodeBlockRoot>
  ),
});

export const CodeBlock = Object.assign(CodeBlockFlat, {
  Root: CodeBlockRoot,
  Header: CodeBlockHeader,
  Filename: CodeBlockFilename,
  CopyButton: CodeBlockCopyButton,
  Content: CodeBlockContent,
});
