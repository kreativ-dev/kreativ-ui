"use client";

import * as React from "react";
import {
  WhenConditionProps,
  resolveVisibleRanges,
  rangesToMediaQuery,
} from "@/components/layout/BreakpointGate/BreakpointGate.rules";
import { defaultBreakpoints } from "../theme/breakpoints";
import {
  subscribeToMediaQuery,
  getMediaQuerySnapshot,
} from "./useBreakpoint.subscription";

/**
 * Lifecycle-aware breakpoint check for cases that genuinely need to decide
 * WHETHER to mount something, not just whether to show it — the honestly-JS
 * counterpart to BreakpointGate, which stays CSS-only/visual-only on
 * purpose. Mirrors BreakpointGate.When's condition props exactly (same
 * only/above/below/matches vocabulary, same precedence/conflict warning),
 * so the two components can never silently disagree about what a condition
 * means.
 *
 * @example
 * const isMobile = useBreakpoint({ below: "md" });
 * return isMobile ? <MobileNavigation /> : <DesktopNavigation />;
 *
 * @example
 * const isTablet = useBreakpoint({ only: "md" });
 *
 * @example
 * const isWide = useBreakpoint({ matches: { base: false, lg: true } });
 */
export function useBreakpoint(condition: WhenConditionProps): boolean {
  const query = React.useMemo(
    () => rangesToMediaQuery(resolveVisibleRanges(condition), defaultBreakpoints),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [condition.only, condition.above, condition.below, JSON.stringify(condition.matches)]
  );

  return React.useSyncExternalStore(
    (onStoreChange) => subscribeToMediaQuery(query, onStoreChange),
    () => getMediaQuerySnapshot(query),
    () => false // SSR snapshot: no real viewport on the server, caller sees `false` until client mount
  );
}
