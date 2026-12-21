"use client";

import { useEffect, useRef } from "react";
import type { HTMLAttributes } from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useLightBox } from "./LightBox.context";
import { useLightBoxControls } from "./LightBoxControls";

export type LightBoxThumbnailStripProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
>;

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
  render: (props, ref) => {
    const { items, activeIndex } = useLightBox("LightBox.ThumbnailStrip");
    const { goTo } = useLightBoxControls();
    const stripRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      const active = stripRef.current?.querySelector<HTMLElement>(
        '[aria-current="true"]',
      );
      active?.scrollIntoView?.({ block: "nearest", inline: "center" });
    }, [activeIndex]);

    return (
      <div
        role="group"
        aria-label="Thumbnails"
        {...props}
        ref={composeRefs<HTMLDivElement>(ref, stripRef)}
        data-part="thumbnail-strip"
      >
        {items.map((item, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={`${item.src}-${index}`}
              type="button"
              aria-label={`Show image ${index + 1}${item.alt ? `: ${item.alt}` : ""}`}
              aria-current={active ? "true" : undefined}
              data-part="thumbnail"
              data-state={active ? "active" : "inactive"}
              onClick={() => goTo(index)}
            >
              <img src={item.thumbnail ?? item.src} alt="" draggable={false} />
            </button>
          );
        })}
      </div>
    );
  },
});
