"use client";

import { BreakpointGateRoot } from "./BreakpointGate.Root";
import {
  BreakpointGateWhen,
  BreakpointGateWhenProps,
} from "./BreakpointGate.When";

/**
 * Flat single-child sugar — for the common case of gating one subtree
 * without needing Root's grouping. Internally just a `When` with no Root
 * wrapper, since Root carries no state this is a pure convenience, not a
 * different code path.
 *
 * @example
 * <BreakpointGate only="md">
 *   <TabletNavigation />
 * </BreakpointGate>
 */
export const BreakpointGate = Object.assign(
  (props: BreakpointGateWhenProps) => <BreakpointGateWhen {...props} />,
  {
    Root: BreakpointGateRoot,
    When: BreakpointGateWhen,
  },
);

export type { BreakpointGateWhenProps } from "./BreakpointGate.When";
export type { BreakpointGateRootProps } from "./BreakpointGate.Root";
export type {
  WhenConditionProps,
  ResponsiveVisibility,
} from "./BreakpointGate.rules";
export { useBreakpoint } from "@/hooks";
