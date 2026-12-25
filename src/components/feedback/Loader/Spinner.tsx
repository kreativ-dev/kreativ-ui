"use client";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { resolveAnimationFor } from "./Loader.animation";
import { useLoaderContext } from "./Loader.context";
import type { SpinnerProps } from "./Loader.types";

const SIZE_PX = { sm: 16, md: 24, lg: 40 } as const;
const STROKE = { thin: 2, regular: 3, thick: 4 } as const;
const DURATION_S = { slow: 1.2, normal: 0.8, fast: 0.5 } as const;

/**
 * Rotating arc. Rotation alone signals loading, so `animation` always resolves to `"none"`.
 *
 * @example
 * <Spinner size="lg" variant="subtle" label="Saving" />
 */
export const Spinner = createComponent<SpinnerProps, HTMLSpanElement>({
  displayName: "Spinner",
  __kui: { role: "display", skeleton: "rect" },
  render: (props, ref) => {
    const {
      size = "md",
      thickness = "regular",
      speed = "normal",
      color = "brand",
      variant = "solid",
      label = "Loading",
      animation,
      className,
      style,
      ...rest
    } = props;
    const { theme } = useTheme();
    const ctx = useLoaderContext();
    const resolved = resolveAnimationFor("spinner", animation ?? ctx.animation);
    const sw = STROKE[thickness];
    const r = (24 - sw) / 2;
    const c = 2 * Math.PI * r;
    const px = SIZE_PX[size];

    return (
      <span
        ref={ref}
        role="status"
        aria-label={label}
        data-kui-spinner=""
        data-animation={resolved}
        className={cn("inline-flex", className)}
        style={style}
        {...rest}
      >
        <svg
          viewBox="0 0 24 24"
          width={px}
          height={px}
          fill="none"
          className={resolveRecipe(theme.recipes.Spinner, { color })}
          style={{ animationDuration: `${DURATION_S[speed]}s` }}
          aria-hidden="true"
        >
          {variant === "subtle" && (
            <circle
              data-spinner-track=""
              cx="12"
              cy="12"
              r={r}
              stroke="currentColor"
              strokeWidth={sw}
              opacity={0.2}
            />
          )}
          <circle
            data-spinner-arc=""
            cx="12"
            cy="12"
            r={r}
            stroke="currentColor"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={`${c * 0.28} ${c}`}
          />
        </svg>
      </span>
    );
  },
});
