"use client";

import * as React from "react";
import type { SegmentedControlsContextValue } from "./SegmentedControls.types";

export const SegmentedControlsContext =
  React.createContext<SegmentedControlsContextValue | null>(null);

export function useSegmentedControlsContext(partName: string) {
  const ctx = React.useContext(SegmentedControlsContext);
  if (!ctx) {
    throw new Error(
      `SegmentedControls.${partName} must be rendered inside <SegmentedControls.Root>.`,
    );
  }
  return ctx;
}
