"use client";
import type { CSSProperties } from "react";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { resolveAnimationFor } from "./Loader.animation";
import { useLoaderContext } from "./Loader.context";
import type { LoaderSize, SkeletonProps, SkeletonShape } from "./Loader.types";

/** Pixel dimensions per shape and size token. Text = line height, circle = diameter, others = height. */
const SIZE_PX: Record<SkeletonShape, Record<LoaderSize, number>> = {
  text: { xs: 10, sm: 12, md: 16, lg: 20, xl: 24 },
  circle: { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 },
  rect: { xs: 16, sm: 24, md: 40, lg: 64, xl: 96 },
  "input-shaped": { xs: 28, sm: 32, md: 40, lg: 48, xl: 56 },
};

/**
 * Standalone placeholder block. Renders through the same primitive that
 * `Loader.Item` composes when it auto-generates a skeleton.
 *
 * @example
 * <Skeleton shape="text" count={3} />
 * <Skeleton shape="circle" size="lg" />
 * <Skeleton width={200} height={20} animation="shimmer" />
 *
 * Decorative: always `aria-hidden`. Mark the surrounding region `aria-busy` instead.
 */
export const Skeleton = createComponent<SkeletonProps, HTMLDivElement>({
  displayName: "Skeleton",
  __kui: { role: "display", skeleton: "rect" },
  render: (props, ref) => {
    const {
      shape = "rect",
      size = "md",
      width,
      height,
      count = 1,
      animation,
      className,
      style,
      ...rest
    } = props;
    const { theme } = useTheme();
    const ctx = useLoaderContext();
    const resolved = resolveAnimationFor(
      "skeleton",
      animation ?? ctx.animation,
    );
    const cls = resolveRecipe(theme.recipes.Skeleton, {
      shape,
      animation: resolved,
    });
    const base = SIZE_PX[shape][size];

    const dims: CSSProperties =
      shape === "circle"
        ? { width: width ?? height ?? base, height: height ?? width ?? base }
        : { width: width ?? "100%", height: height ?? base };

    if (shape === "text" && count > 1) {
      return (
        <div
          ref={ref}
          aria-hidden="true"
          data-kui-skeleton=""
          data-shape="text"
          data-animation={resolved}
          className={cn("flex flex-col gap-2", className)}
          style={{ width: dims.width, ...style }}
          {...rest}
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              data-skeleton-line=""
              className={cls}
              style={{
                width: i === count - 1 ? "60%" : "100%",
                height: dims.height,
              }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-kui-skeleton=""
        data-shape={shape}
        data-animation={resolved}
        className={cn(cls, className)}
        style={{ ...dims, ...style }}
        {...rest}
      />
    );
  },
});
