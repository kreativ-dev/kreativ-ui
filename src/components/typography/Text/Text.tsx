"use client";

import { useTheme } from "@splenddev/kreativ-core";
import { useTypography } from "@splenddev/kreativ-core/hooks";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import type { TextProps } from "./Text.types";

export const Text = createComponent<TextProps, HTMLElement>({
  displayName: "Text",
  __kui: {
    role: "display",
    video: {
      id: "text",
      safe: true,
      acceptsChildren: false,
    },
    typographyProp: { prop: "typography" },
    editableProps: [
      { prop: "typography", group: "Appearance", label: "Typography" },
      { prop: "color", group: "Appearance", label: "Color" },
      { prop: "weight", group: "Appearance", label: "Weight" },
      { prop: "italic", group: "Appearance", label: "Italic" },
      { prop: "align", group: "Layout", label: "Align" },
      { prop: "truncate", group: "Layout", label: "Truncate" },
      { prop: "clampLines", group: "Layout", label: "Clamp lines" },
      { prop: "children", group: "Content", label: "Text" },
    ],
  },
  render: (
    {
      as: Tag = "p",
      typography: typographyName = "body",
      color,
      align,
      truncate,
      clampLines,
      weight,
      italic,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const typographyStyle = useTypography(typographyName);

    return (
      <Tag
        ref={ref}
        className={cn(
          resolveRecipe(theme.recipes.Text, {
            align,
            weight,
            italic: !!italic,
            truncate: !!truncate,
            clamp: !!clampLines,
          }),
          className,
        )}
        style={{
          ...typographyStyle,
          color: color ? `var(--kui-${color}, ${color})` : undefined,
          WebkitLineClamp: clampLines,
          ...style,
        }}
        {...rest}
      >
        {children}
      </Tag>
    );
  },
});
