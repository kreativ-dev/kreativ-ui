"use client";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { resolveAnimationFor } from "./Loader.animation";
import { useLoaderContext } from "./Loader.context";
import type { DotsProps } from "./Loader.types";

/**
 * Two modes on one component:
 * - Loading (default): `count` dots that bounce (`pulse`) or fade, staggered.
 * - Step: set `activeIndex` and Dots becomes a static step indicator — the active
 *   dot is full opacity, the rest dimmed, regardless of `animation`.
 *
 * @example
 * <Dots /> // bouncing loader
 * <Dots count={4} activeIndex={1} /> // step 2 of 4
 */
export const Dots = createComponent<DotsProps, HTMLSpanElement>({
  displayName: "Dots",
  __kui: { role: "display", skeleton: "rect" },
  render: (props, ref) => {
    const {
      count = 3,
      activeIndex,
      size = "md",
      color = "brand",
      label,
      animation,
      className,
      ...rest
    } = props;
    const { theme } = useTheme();
    const ctx = useLoaderContext();
    const step = activeIndex !== undefined;
    const resolved = step
      ? "none"
      : resolveAnimationFor("dots", animation ?? ctx.animation);
    const accessible =
      label ?? (step ? `Step ${activeIndex + 1} of ${count}` : "Loading");

    return (
      <span
        ref={ref}
        role="status"
        aria-label={accessible}
        data-kui-dots=""
        data-mode={step ? "step" : "loading"}
        data-animation={resolved}
        className={cn(resolveRecipe(theme.recipes.Dots, {}), className)}
        {...rest}
      >
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            data-dot=""
            data-active={step ? String(i === activeIndex) : undefined}
            className={resolveRecipe(theme.recipes.Dot, {
              size,
              color,
              animation: resolved,
              active: step ? String(i === activeIndex) : "unset",
            })}
            style={
              resolved === "none"
                ? undefined
                : { animationDelay: `${i * 150}ms` }
            }
          />
        ))}
      </span>
    );
  },
});
