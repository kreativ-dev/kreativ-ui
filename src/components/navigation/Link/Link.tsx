"use client";

import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import type { LinkProps } from "./Link.types";

export const Link = createComponent<LinkProps, HTMLAnchorElement>({
  displayName: "Link",
  __kui: {
    role: "navigation",
    supports: { disabled: true },
    video: {
      id: "link",
      safe: true,
      acceptsChildren: false,
    },
    editableProps: [
      { prop: "variant", group: "Appearance", label: "Variant" },
      { prop: "color", group: "Appearance", label: "Color" },
      { prop: "underline", group: "Appearance", label: "Underline" },
      { prop: "external", group: "Content", label: "External" },
      { prop: "disabled", group: "State", label: "Disabled" },
      { prop: "children", group: "Content", label: "Text" },
    ],
  },
  render: (
    {
      as: Tag = "a",
      variant = "solid",
      color,
      underline = "hover",
      external,
      externalLabel = "(opens in a new tab)",
      disabled,
      unstyled,
      className,
      style,
      children,
      href,
      target,
      rel,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();

    const recipeClasses = unstyled
      ? ""
      : resolveRecipe(theme.recipes.Link, {
          variant,
          underline,
          color,
          disabled: !!disabled,
        });

    const externalProps = external
      ? {
          target: target ?? "_blank",
          rel: cn("noopener noreferrer", rel),
        }
      : { target, rel };

    return (
      <Tag
        ref={ref}
        href={disabled ? undefined : href}
        role={disabled ? "link" : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={cn(recipeClasses, className)}
        style={style}
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        {...externalProps}
        {...rest}
      >
        {children}
        {external && (
          <>
            <svg
              aria-hidden="true"
              className="kui-link-external-icon ml-[0.25em] inline-block shrink-0"
              width="0.75em"
              height="0.75em"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M4 2h6v6M10 2 2 10"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sr-only"> {externalLabel}</span>
          </>
        )}
      </Tag>
    );
  },
});
