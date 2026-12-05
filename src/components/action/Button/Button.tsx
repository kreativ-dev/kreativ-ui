"use client";

import type { ReactNode } from "react";

import { cn } from "@/utils/cn";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import type { ButtonProps } from "./Button.types";
import { ResponsiveStyle } from "../../internal/ResponsiveStyle";
import { useOptionalButtonGroupContext } from "../ButtonGroup";
import { useTheme } from "@splenddev/kreativ-core";
import {
  useProviderDefaults,
  useResponsiveStyles,
  useSizeStyle,
  useSizeToken,
  useTypography,
} from "@splenddev/kreativ-core/hooks";
import {
  createComponent,
  createFromProps,
} from "@splenddev/kreativ-core/utils";

/**
 * A clickable action. Supports solid, outline and other variants, brand and
 * status colors, theme-driven sizes, left/right icons, a loading state and an
 * icon-only mode.
 *
 * @remarks
 * Inside a `ButtonGroup`, the button inherits the group's `size` unless you pass
 * your own. Any prop can be given a project-wide default through the provider's
 * `defaults` (for example `{ Button: { variant: "outline" } }`); props passed
 * here always win. Use `render` to render your own element (such as a router
 * link) while keeping Button's styling and states.
 *
 * @example
 * ```tsx
 * <Button variant="outline" color="brand" leftIcon={<PlusIcon />}>
 *   New project
 * </Button>
 *
 * <Button isLoading loadingText="Saving…">Save</Button>
 * ```
 */
export const Button = createComponent<ButtonProps, HTMLButtonElement>({
  displayName: "Button",
  __kui: {
    role: "action",
    skeleton: "rect",
    video: {
      id: "button",
      safe: true,
      acceptsChildren: false,
      controlled: ["render", "isLoading"],
    },
    editableProps: [
      { prop: "variant", group: "Appearance", label: "Variant" },
      { prop: "color", group: "Appearance", label: "Color" },
      { prop: "size", group: "Layout", label: "Size" },
      { prop: "fullWidth", group: "Layout", label: "Full width" },
      { prop: "iconOnly", group: "Layout", label: "Icon only" },
      { prop: "loadingText", group: "Content", label: "Loading text" },
      { prop: "isLoading", group: "State", label: "Loading" },
      { prop: "disabled", group: "State", label: "Disabled" },
    ],
    typographyProp: { prop: "typography" },
    sizeProp: { prop: "size" },
  },

  render: (props, ref) => {
    const { theme } = useTheme();
    const group = useOptionalButtonGroupContext();
    const providerDefaults = useProviderDefaults("Button");

    const {
      variant = "solid",
      color = "brand",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled = false,
      typography: typographyName = "body",
      loadingText = undefined,
      className,
      style,
      iconOnly,
      children,
      render,
      ...rest
    } = createFromProps<ButtonProps>({
      providerDefaults,
      generatedProps: group?.size ? { size: group.size } : undefined,
      consumerProps: props,
    });

    const typography = useTypography(typographyName);

    const { style: sizeStyle, responsiveStyles } = useSizeStyle(
      size,
      iconOnly,
      "button",
    );

    const { attribute: responsiveAttribute, style: responsiveCss } =
      useResponsiveStyles(responsiveStyles);

    const iconSize = useSizeToken(size, "iconSize");

    const isDisabled = disabled || isLoading;
    const isInButtonGroup = group !== null;

    const recipeClasses = resolveRecipe(theme.recipes.Button, {
      variant,
      color,
    });

    const resolvedClassName = cn(
      recipeClasses,
      fullWidth && "w-full",
      iconOnly && "aspect-square",
      isLoading && "opacity-90 pointer-events-none text-xs",
      className,
    );

    const resolvedStyle = {
      ...typography,
      ...sizeStyle,
      ...style,
    };

    const groupDataAttributes = {
      "data-kui-button-group-item": isInButtonGroup || undefined,
      "data-kui-group-attached": group?.attached || undefined,
      "data-kui-group-orientation": group?.orientation || undefined,
    };

    const content: ReactNode = (
      <>
        {isLoading && (
          <span
            className="animate-kui-spin rounded-full border-2 border-current border-t-transparent"
            style={{ width: iconSize, height: iconSize }}
            aria-hidden="true"
          />
        )}

        {!isLoading && leftIcon && (
          <span
            className="inline-flex shrink-0 items-center justify-center"
            style={{ width: iconSize, height: iconSize }}
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        {iconOnly && isLoading
          ? null
          : isLoading && loadingText
            ? loadingText
            : children}

        {!isLoading && rightIcon && (
          <span
            className="inline-flex shrink-0 items-center justify-center"
            style={{ width: iconSize, height: iconSize }}
            aria-hidden="true"
          >
            {rightIcon}
          </span>
        )}
      </>
    );

    const buttonElement = render ? (
      render({
        ...rest,
        className: resolvedClassName,
        style: resolvedStyle,
        disabled: isDisabled,
        "aria-disabled": isDisabled || undefined,
        "aria-busy": isLoading || undefined,
        "data-kui-responsive": responsiveAttribute,
        children: content,
      })
    ) : (
      <button
        ref={ref}
        disabled={isDisabled}
        className={resolvedClassName}
        style={resolvedStyle}
        aria-busy={isLoading || undefined}
        aria-disabled={isDisabled || undefined}
        data-kui-responsive={responsiveAttribute}
        type="button"
        {...groupDataAttributes}
        {...rest}
      >
        {content}
      </button>
    );

    return (
      <>
        {responsiveCss && <ResponsiveStyle css={responsiveCss} />}
        {buttonElement}
      </>
    );
  },
});
