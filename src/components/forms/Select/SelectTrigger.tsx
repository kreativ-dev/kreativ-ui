"use client";

import {
  Children,
  CSSProperties,
  useMemo,
  type KeyboardEvent,
  type Ref,
} from "react";
import { ChevronDown } from "lucide-react";
import {
  composeRefs,
  createComponent,
  createFromProps,
  useTheme,
} from "@splenddev/kreativ-core";
import {
  useProviderDefaults,
  useSizeStyle,
} from "@splenddev/kreativ-core/hooks";
import { useResponsiveStyles } from "@/hooks";
import { ResponsiveStyle } from "@/components/internal/ResponsiveStyle";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { cn } from "@/utils/cn";
import { ClearIcon } from "../Input/Input.icons";
import { useSelectContext } from "./Select.context";
import { SelectValue } from "./SelectValue";
import type { SelectTriggerProps } from "./Select.types";
import { useMenuContext } from "@/components/overlays/Menu/Menu.context";
import { cloneElement, isValidElement, type ReactNode } from "react";

function withDefaultIconSize(
  icon: ReactNode,
  defaultSize: number | string = "1.15em",
): ReactNode {
  if (!isValidElement<{ size?: number | string }>(icon)) return icon;
  if (typeof icon.type === "string") return icon;
  if (icon.props.size != null) return icon;
  return cloneElement(icon, { size: defaultSize });
}

const NO_RESPONSIVE_STYLES = {};

export const SelectTrigger = createComponent<
  SelectTriggerProps,
  HTMLButtonElement
>({
  displayName: "SelectTrigger",
  __kui: {
    groupSlot: "Select",
  },
  render(consumerProps, ref) {
    const ctx = useSelectContext("Select.Trigger");
    const menu = useMenuContext("Select.Trigger");
    const { theme } = useTheme();
    const { Trigger } = useProviderDefaults("Select");

    const { className, children, startIcon, onKeyDown, ...props } =
      createFromProps<SelectTriggerProps>({
        providerDefaults: Trigger,
        consumerProps,
      });

    const resolvedSize = ctx.size ?? "xs";

    const {
      style: sizeStyle,
      responsiveStyles,
      fontSize,
    } = useSizeStyle(resolvedSize, false, "select");
    const responsiveWithFont = useMemo(() => {
      if (!responsiveStyles) return undefined;
      return Object.fromEntries(
        Object.entries(responsiveStyles).map(([bp, s]) => [
          bp,
          s.fontSize
            ? ({ ...s, "--kui-select-font-size": s.fontSize } as CSSProperties)
            : s,
        ]),
      );
    }, [responsiveStyles]);

    const { attribute, style: responsiveCss } = useResponsiveStyles(
      responsiveWithFont ?? NO_RESPONSIVE_STYLES,
    );

    const state = ctx.isInvalid ? "error" : ctx.isSuccess ? "success" : "none";

    const wrapperClasses = cn(
      resolveRecipe(theme.recipes.FormControl, {
        variant: ctx.variant,
        state,
        rounded: Boolean(ctx.rounded),
        fullWidth: true,
        disabled: ctx.disabled,
      }),
      "h-[var(--kui-select-height)] px-[var(--kui-select-padding-x)]",
      className,
    );

    const hasContent = Children.toArray(children).length > 0;
    const showClear = ctx.clearable && ctx.value !== undefined && !ctx.disabled;

    const buttonRef = useMemo(
      () =>
        composeRefs<HTMLButtonElement>(
          menu.refs.setReference as Ref<HTMLButtonElement>,
          ref,
        ),
      [menu.refs.setReference, ref],
    );

    const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      if (
        (e.key === "Backspace" || e.key === "Delete") &&
        ctx.clearable &&
        ctx.value !== undefined &&
        !menu.open
      ) {
        e.preventDefault();
        ctx.onClear();
      }
    };

    return (
      <>
        <ResponsiveStyle css={responsiveCss} />
        <div
          ref={menu.refs.setPositionReference}
          data-kui-responsive={attribute}
          className={wrapperClasses}
          style={
            {
              ...sizeStyle,
              ...(responsiveStyles
                ? {}
                : { "--kui-select-font-size": fontSize }),
            } as CSSProperties
          }
        >
          <button
            {...menu.getReferenceProps({ ...props, onKeyDown: handleKeyDown })}
            ref={buttonRef}
            type="button"
            id={ctx.triggerId}
            aria-labelledby={ctx.labelId}
            aria-invalid={ctx.isInvalid || undefined}
            aria-describedby={ctx.describedBy}
            aria-required={ctx.required || undefined}
            disabled={ctx.disabled}
            tabIndex={ctx.tabIndex}
            data-state={menu.open ? "open" : "closed"}
            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 bg-transparent text-left outline-none disabled:cursor-not-allowed"
          >
            {startIcon && (
              <span
                aria-hidden
                className="inline-flex shrink-0 items-center text-kui-text-muted"
              >
                {withDefaultIconSize(startIcon, fontSize)}
              </span>
            )}
            {hasContent ? children : <SelectValue />}
            <ChevronDown
              aria-hidden
              size="1.15em"
              className={cn(
                "ml-auto shrink-0 text-kui-text-muted transition-transform duration-200",
                menu.open && "rotate-180",
              )}
            />
          </button>

          {showClear && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                ctx.onClear();
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="flex shrink-0 items-center justify-center text-kui-text-muted transition-colors hover:text-kui-text [&_svg]:size-[1.15em]"
            >
              <ClearIcon />
            </button>
          )}
        </div>
      </>
    );
  },
});
