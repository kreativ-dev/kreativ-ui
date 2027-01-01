"use client";

import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { useEffect, useRef, useState } from "react";
import type { ReactNode, CSSProperties } from "react";

/**
 * Recipe for Marquee's outer wrapper.
 *
 * Register under `theme.recipes.Marquee` in your `defaultRecipes`
 * collection (or via `extendRecipe("Marquee", marqueeRecipe)`), following
 * the same flat per-component-key convention used by Input/Button. Marquee
 * has no compound parts, so one key is all it needs — no slot shape.
 *
 * `fade`'s variant classes are intentionally empty: the edge fade is a
 * `mask-image` gradient (see marquee.css), not a Tailwind utility, and is
 * applied via the `[data-fade]` attribute selector instead of a recipe
 * class. The `fade` variant still exists here so `resolveRecipe` doesn't
 * warn on an unknown key when the component passes it.
 */

/**
 * Props for the {@link Marquee} component.
 */
export interface MarqueeProps {
  /**
   * Scrolls the content vertically instead of horizontally.
   * @default false
   */
  vertical?: boolean;

  /**
   * Reverses the scroll direction.
   *
   * With `vertical={false}`, content normally scrolls right-to-left; `reverse`
   * makes it scroll left-to-right. With `vertical`, it flips bottom-to-top
   * scrolling to top-to-bottom.
   * @default false
   */
  reverse?: boolean;

  /**
   * Scroll speed in pixels per second. Higher values scroll faster.
   * @default 40
   */
  speed?: number;

  /**
   * Number of times the content is duplicated to form the scrolling track.
   *
   * Increase this if your content is narrower (or shorter, when `vertical`)
   * than its container, so the loop doesn't show a visible gap.
   * @default 2
   */
  repeat?: number;

  /**
   * Pauses the scroll animation while the pointer hovers the marquee.
   * @default true
   */
  pauseOnHover?: boolean;

  /**
   * Space between each repeated copy of the content. Accepts a number
   * (pixels) or any valid CSS length/token string.
   */
  gap?: number | string;

  /**
   * Applies a gradient fade mask to the leading/trailing edges so content
   * appears to scroll in and out smoothly rather than clipping abruptly.
   * @default true
   */
  fade?: boolean;

  /** Content to scroll. Rendered `repeat` times to form a seamless loop. */
  children: ReactNode;

  /** Additional class names applied to the outer wrapper. */
  className?: string;
}

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

/**
 * Marquee scrolls its children continuously along one axis to create a
 * ticker/logo-wall style effect.
 *
 * Content is internally duplicated (`repeat`) to form a seamless, looping
 * track; duplicated copies are hidden from assistive tech via
 * `aria-hidden`, so consumers should write their content once as children.
 *
 * @example
 * ```tsx
 * <Marquee speed={50} pauseOnHover>
 *   <Logo />
 *   <Logo />
 *   <Logo />
 * </Marquee>
 * ```
 *
 * @example Vertical, reversed
 * ```tsx
 * <Marquee vertical reverse speed={30}>
 *   <Testimonial />
 * </Marquee>
 * ```
 */
export const Marquee = createComponent<MarqueeProps, HTMLDivElement>({
  displayName: "Marquee",
  __kui: {
    role: "display",
    video: {
      id: "marquee",
      safe: false,
      acceptsChildren: true,
      motionGated: true,
      controlled: ["speed", "pauseOnHover"],
    },
    editableProps: [
      { prop: "vertical", group: "Layout", label: "Vertical" },
      { prop: "reverse", group: "Layout", label: "Reverse direction" },
      { prop: "speed", group: "State", label: "Speed" },
      { prop: "repeat", group: "Content", label: "Repeat count" },
      { prop: "pauseOnHover", group: "State", label: "Pause on hover" },
      { prop: "gap", group: "Layout", label: "Gap" },
      { prop: "fade", group: "Appearance", label: "Edge fade" },
    ],
  },
  render: (
    {
      vertical = false,
      reverse = false,
      speed = 40,
      repeat = 2,
      pauseOnHover = true,
      gap,
      fade = true,
      children,
      className,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();

    const safeRepeat = Math.max(2, repeat);
    const gapValue = toCssLength(gap);

    // One copy's worth of the track (the rest are duplicates for looping),
    // measured so `speed` (px/sec) can be converted into a CSS animation
    // duration. Re-measures on resize and when content/repeat/gap change.
    const segmentRef = useRef<HTMLDivElement>(null);
    const [segmentSize, setSegmentSize] = useState(0);

    useEffect(() => {
      const el = segmentRef.current;
      if (!el) return;

      const measure = () => {
        setSegmentSize(vertical ? el.offsetHeight : el.offsetWidth);
      };

      measure();

      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vertical, gapValue, safeRepeat, children]);

    const duration = segmentSize > 0 ? segmentSize / speed : 0;

    const style: CSSProperties = {
      ["--kui-marquee-gap" as string]: gapValue ?? "1rem",
      ["--kui-marquee-duration" as string]:
        duration > 0 ? `${duration}s` : "0s",
    };

    return (
      <div
        ref={ref}
        data-kui-marquee=""
        data-vertical={vertical || undefined}
        data-pause-on-hover={pauseOnHover || undefined}
        data-fade={fade || undefined}
        className={cn(
          resolveRecipe(theme.recipes.Marquee, {
            vertical,
            fade,
          }),
          "group relative overflow-hidden",
          className,
        )}
        style={style}
        {...rest}
      >
        <div
          data-kui-marquee-track=""
          className={cn(
            "flex w-max gap-(--kui-marquee-gap)",
            vertical && "h-max w-auto flex-col",
            duration > 0 &&
              (vertical
                ? "animate-[kui-marquee-vertical_var(--kui-marquee-duration)_linear_infinite]"
                : "animate-[kui-marquee_var(--kui-marquee-duration)_linear_infinite]"),
            reverse && "[animation-direction:reverse]",
            pauseOnHover && "group-hover:[animation-play-state:paused]",
          )}
        >
          {Array.from({ length: safeRepeat }, (_, i) => (
            <div
              key={i}
              ref={i === 0 ? segmentRef : undefined}
              data-kui-marquee-item=""
              aria-hidden={i === 0 ? undefined : true}
              className={cn(
                "flex shrink-0 items-center gap-(--kui-marquee-gap)",
                vertical && "flex-col",
              )}
            >
              {children}
            </div>
          ))}
        </div>
      </div>
    );
  },
});
