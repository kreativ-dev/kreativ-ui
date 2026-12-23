"use client";

import { useEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { type LightBoxItem, useLightBox } from "./LightBox.context";
import { useLightBoxControls } from "./LightBoxControls";
import { useLightBoxRecipe } from "./LightBox.recipe";

export type LightBoxThumbnailOrientation = "horizontal" | "vertical";

export interface LightBoxThumbnailStripRenderProps {
  items: readonly LightBoxItem[];
  activeIndex: number;
  goTo: (index: number) => void;
}

export interface LightBoxThumbnailStripProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  orientation?: LightBoxThumbnailOrientation;
  scrollToActive?: boolean;
  itemClassName?: string;
  imageClassName?: string;
  children?: (props: LightBoxThumbnailStripRenderProps) => ReactNode;
}

/**
 * A row of thumbnails, one per item, with the active one marked (`aria-current`, `data-state`).
 * Pressing a thumbnail goes through `useLightBoxControls().goTo`, so the strip itself never
 * changes the index. Uses each item's `thumbnail`, falling back to its `src`.
 */

export const LightBoxThumbnailStrip = createComponent<
  LightBoxThumbnailStripProps,
  HTMLDivElement
>({
  displayName: "LightBox.ThumbnailStrip",
  __kui: { role: "navigation", groupSlot: "LightBox" },

  render: (
    {
      className,
      itemClassName,
      imageClassName,
      orientation = "horizontal",
      scrollToActive = true,
      children,
      ...props
    },
    ref,
  ) => {
    const { items, activeIndex } = useLightBox("LightBox.ThumbnailStrip");

    const { goTo } = useLightBoxControls();

    const stripRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      if (!scrollToActive) return;

      const active = stripRef.current?.querySelector<HTMLElement>(
        '[aria-current="true"]',
      );

      active?.scrollIntoView?.({
        behavior: "smooth",
        block: orientation === "vertical" ? "center" : "nearest",
        inline: orientation === "horizontal" ? "center" : "nearest",
      });
    }, [activeIndex, orientation, scrollToActive]);

    const renderProps = {
      items,
      activeIndex,
      goTo,
    };

    return (
      <div
        role="group"
        aria-label="Thumbnails"
        {...props}
        ref={composeRefs<HTMLDivElement>(ref, stripRef)}
        className={useLightBoxRecipe("LightBoxThumbnailStrip", className, {
          orientation,
        })}
        data-part="thumbnail-strip"
        data-orientation={orientation}
      >
        {children
          ? children(renderProps)
          : items.map((item, index) => {
              const active = index === activeIndex;

              return (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  aria-label={`Show image ${index + 1}${item.alt ? `: ${item.alt}` : ""}`}
                  aria-current={active ? "true" : undefined}
                  className={useLightBoxRecipe(
                    "LightBoxThumbnail",
                    itemClassName,
                    { state: active ? "active" : "inactive" },
                  )}
                  data-part="thumbnail"
                  data-state={active ? "active" : "inactive"}
                  onClick={() => goTo(index)}
                >
                  <img
                    src={item.thumbnail ?? item.src}
                    alt=""
                    draggable={false}
                    className={imageClassName}
                  />
                </button>
              );
            })}
      </div>
    );
  },
});
