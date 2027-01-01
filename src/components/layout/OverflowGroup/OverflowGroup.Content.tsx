"use client";

import * as React from "react";
import { useOverflowGroupContext } from "./OverflowGroup.context";
import { OverflowGroupHiddenEntry } from "./OverflowGroup.context";

export interface OverflowGroupContentProps {
  /**
   * Optional render-prop override for full control over menu-row markup
   * (e.g. wrapping each entry in a real `Menu.Item` with its own onSelect).
   * When omitted — the common `<OverflowGroup.Content />` case — each
   * hidden item's `label` (or its `children` when `label` was never set)
   * is rendered as a plain React fragment per entry; the consumer composing
   * this inside `<Menu.Content>` is expected to supply the actual
   * `Menu.Item` wrapping via the render-prop whenever real menu semantics
   * (keyboard selection, onSelect) are needed — OverflowGroup itself has no
   * concept of a selectable menu row.
   */
  children?: (hiddenItems: OverflowGroupHiddenEntry[]) => React.ReactNode;
}

export function OverflowGroupContent(props: OverflowGroupContentProps) {
  const ctx = useOverflowGroupContext("Content");

  if (props.children) {
    return <>{props.children(ctx.hiddenItems)}</>;
  }

  return (
    <>
      {ctx.hiddenItems.map((entry) => (
        <React.Fragment key={entry.key}>{entry.label}</React.Fragment>
      ))}
    </>
  );
}
