"use client";

import * as React from "react";
import { createComponent } from "@splenddev/kreativ-core";

export interface BreakpointGateRootProps {
  /**
   * Any number of `BreakpointGate.When` children. Root carries no state and
   * renders no DOM wrapper of its own (`display: contents` semantics) —
   * unlike Popover.Root/Menu.Root (context providers), Root here exists
   * purely for compound-API symmetry and as a visual grouping point in JSX,
   * since this component is CSS-driven and needs no shared runtime state
   * across its When children.
   */
  children?: React.ReactNode;
}

export const BreakpointGateRoot = createComponent<BreakpointGateRootProps, HTMLDivElement>({
  displayName: "BreakpointGate.Root",
  __kui: {
    role: "layout",
    skeleton: "none",
    editableProps: [{ prop: "children", group: "Content" }],
  },
  render: (props) => <React.Fragment>{props.children}</React.Fragment>,
});
