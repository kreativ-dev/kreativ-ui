"use client";

import { useEffect, useState } from "react";
import { useTypography } from "@splenddev/kreativ-core/hooks";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import {
  DEFAULT_SYNTAX_THEME,
  cacheKey,
  highlight,
  normalizeCode,
  readCache,
} from "./SyntaxHighlighter.highlighter";
import type { SyntaxHighlighterProps } from "./SyntaxHighlighter.types";

export const SyntaxHighlighter = createComponent<
  SyntaxHighlighterProps,
  HTMLDivElement
>({
  displayName: "SyntaxHighlighter",
  __kui: {
    role: "display",
    skeleton: "rect",
    video: {
      id: "syntaxHighlighter",
      safe: false,
      acceptsChildren: false,
      motionGated: false,
      controlled: [],
    },
  },
  render: (
    {
      code,
      language,
      theme = DEFAULT_SYNTAX_THEME,
      getLineClassName,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const mono = useTypography("mono");
    const source = normalizeCode(code);
    const lines = source.split("\n");
    const lineClasses = getLineClassName
      ? lines.map((_, i) => getLineClassName(i + 1) ?? "")
      : [];

    const options = { code: source, language, theme, lineClasses };
    const key = cacheKey(options);

    const [result, setResult] = useState<{ key: string; html: string } | null>(
      null,
    );
    const html = result?.key === key ? result.html : readCache(key);

    useEffect(() => {
      if (readCache(key)) return;
      let live = true;
      highlight(options)
        .then((h) => live && setResult({ key, html: h }))
        .catch(() => {
        });
      return () => {
        live = false;
      };
    }, [key]);

    const dual = typeof theme !== "string";
    const merged = { ...mono, ...style };
    const classes = cn("kui-syntax", className);

    if (html) {
      return (
        <div
          ref={ref}
          className={classes}
          style={merged}
          data-dual={dual ? "" : undefined}
          data-highlighted=""
          dangerouslySetInnerHTML={{ __html: html }}
          {...rest}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={classes}
        style={merged}
        data-dual={dual ? "" : undefined}
        {...rest}
      >
        <pre tabIndex={0} >
          <code>
            {lines.map((text, i) => (
              <span
                key={i}
                className={cn("line", lineClasses[i])}
                data-line={i + 1}
              >
                {text}
              </span>
            ))}
          </code>
        </pre>
      </div>
    );
  },
});
