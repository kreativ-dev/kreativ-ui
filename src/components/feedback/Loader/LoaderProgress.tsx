"use client";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { resolveAnimationFor } from "./Loader.animation";
import { useLoaderContext } from "./Loader.context";
import type { LoaderProgressProps } from "./Loader.types";

/**
 * Indeterminate sweeping bar — the `"progress"` representation of `Loader.Item`.
 * For a real 0–100 value use the standalone `Progress` component instead.
 * The sweep is built in, so `animation` always resolves to `"none"`.
 */
export const LoaderProgress = createComponent<
  LoaderProgressProps,
  HTMLDivElement
>({
  displayName: "LoaderProgress",
  __kui: { role: "display", skeleton: "rect" },
  render: (props, ref) => {
    const { label = "Loading", animation, className, ...rest } = props;
    const { theme } = useTheme();
    const ctx = useLoaderContext();
    const resolved = resolveAnimationFor(
      "progress",
      animation ?? ctx.animation,
    );
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label}
        data-kui-loader-progress=""
        data-animation={resolved}
        className={cn(
          resolveRecipe(theme.recipes.LoaderProgress, {}),
          className,
        )}
        {...rest}
      >
        <div className={resolveRecipe(theme.recipes.LoaderProgressBar, {})} />
      </div>
    );
  },
});
