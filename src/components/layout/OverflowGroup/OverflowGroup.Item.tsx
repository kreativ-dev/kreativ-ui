"use client";

import * as React from "react";
import { createComponent, composeRefs } from "@splenddev/kreativ-core";
import { useOverflowGroupContext } from "./OverflowGroup.context";

let itemCounter = 0;

export interface OverflowGroupItemProps {
  /** Stable identity for this item across renders — required for the hide/show algorithm and the Overflow menu's keyed list. Falls back to a generated id if omitted, but an omitted key means DOM-order tiebreaking can't survive a reorder; pass a real key for lists that reorder. */
  itemKey?: string;
  /** Lower hides first. Omitted = hides before any item that set one, tiebroken by DOM order. */
  priority?: number;
  /**
   * What `OverflowGroup.Content` renders for this item once it overflows
   * into the menu — e.g. a plain string like "Export". Falls back to
   * `children` when omitted, but `children` is very often a fully-styled
   * `<Button variant="ghost">Export</Button>` that is wrong chrome for a
   * menu row; pass `label` explicitly whenever the toolbar child and the
   * menu-row content should look different.
   */
  label?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const OverflowGroupItem = createComponent<
  OverflowGroupItemProps,
  HTMLDivElement
>({
  displayName: "OverflowGroup.Item",
  __kui: {
    role: "layout",
    groupSlot: "OverflowGroup",
    skeleton: "preserve",
    editableProps: [
      { prop: "priority", group: "Layout" },
      { prop: "children", group: "Content" },
    ],
  },
  render: (props, ref) => {
    const { itemKey, priority, label, children, className, style, ...rest } =
      props;
    const ctx = useOverflowGroupContext("Item");

    const generatedKeyRef = React.useRef<string>("");
    if (!generatedKeyRef.current) {
      generatedKeyRef.current = `overflow-item-${++itemCounter}`;
    }
    const key = itemKey ?? generatedKeyRef.current;

    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const indexRef = React.useRef<number>(-1);
    if (indexRef.current === -1) {
      indexRef.current = itemCounter;
    }

    React.useLayoutEffect(() => {
      const node = nodeRef.current;
      if (!node) return;
      ctx.registerItem(
        key,
        node,
        priority,
        indexRef.current,
        label ?? children,
      );
      return () => ctx.unregisterItem(key);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, priority, label, children]);

    const isHidden = ctx.fitResult.hiddenKeys.has(key);

    React.useEffect(() => {
      const node = nodeRef.current;
      if (node) (node as HTMLElement & { inert: boolean }).inert = isHidden;
    }, [isHidden]);

    return (
      <div
        ref={composeRefs(ref, nodeRef)}
        className={className}
        style={
          isHidden
            ? {
                ...style,
                visibility: "hidden",
                position: "absolute",
                pointerEvents: "none",
              }
            : style
        }
        aria-hidden={isHidden || undefined}
        {...rest}
      >
        {children}
      </div>
    );
  },
});
