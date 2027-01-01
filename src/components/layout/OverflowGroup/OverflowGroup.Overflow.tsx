"use client";

import * as React from "react";
import { useOverflowGroupContext } from "./OverflowGroup.context";

export interface OverflowGroupOverflowProps {
  /** Composes a Menu (or any consumer-chosen overlay) around Trigger/Content — this part renders no DOM of its own, same precedent as Menu.Root/Popover.Root: a pure context provider. The measurable/hidden boundary lives on Trigger instead, since Trigger is the one real DOM node guaranteed to exist whether or not the composed menu is open. */
  children?: React.ReactNode;
}

export function OverflowGroupOverflow(props: OverflowGroupOverflowProps) {
  useOverflowGroupContext("Overflow");
  return <>{props.children}</>;
}
