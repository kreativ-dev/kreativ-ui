"use client";

import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { Text } from "../Text/Text";
import type { HeadingProps, HeadingLevel } from "./Heading.types";

const LEVEL_TAG = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} as const satisfies Record<HeadingLevel, string>;

export const Heading = createComponent<HeadingProps, HTMLElement>({
  displayName: "Heading",
  __kui: {
    role: "display",
    video: {
      id: "heading",
      safe: true,
      acceptsChildren: false,
    },
    typographyProp: { prop: "typography" },
    editableProps: [
      { prop: "level", group: "Appearance", label: "Level" },
      { prop: "typography", group: "Appearance", label: "Typography" },
      { prop: "color", group: "Appearance", label: "Color" },
      { prop: "weight", group: "Appearance", label: "Weight" },
      { prop: "align", group: "Layout", label: "Align" },
      { prop: "balance", group: "Layout", label: "Balance" },
      { prop: "children", group: "Content", label: "Text" },
    ],
  },
  render: (
    { level = 2, as, typography, balance, className, children, ...rest },
    ref,
  ) => {
    const { theme } = useTheme();

    return (
      <Text
        ref={ref}
        as={as ?? LEVEL_TAG[level]}
        typography={typography ?? `h${level}`}
        className={cn(
          resolveRecipe(theme.recipes.Heading, { balance: !!balance }),
          className,
        )}
        {...rest}
      >
        {children}
      </Text>
    );
  },
});
