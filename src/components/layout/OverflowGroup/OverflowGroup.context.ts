import * as React from "react";
import { FitResult } from "./OverflowGroup.fit";

export type OverflowGroupOrientation = "horizontal" | "vertical";

export interface OverflowGroupHiddenEntry {
  key: string;
  /** What Content renders for this item inside the overflow menu — the Item's own `label` prop, or its `children` when `label` was omitted. */
  label: React.ReactNode;
}

export interface OverflowGroupContextValue {
  orientation: OverflowGroupOrientation;
  /** Each Item registers its own measuring ref + static metadata on mount, deregisters on unmount. */
  registerItem: (
    key: string,
    node: HTMLElement,
    priority: number | undefined,
    index: number,
    label: React.ReactNode
  ) => void;
  unregisterItem: (key: string) => void;
  /** Each Item reads this to know whether IT SPECIFICALLY is currently visible or overflowed. */
  fitResult: FitResult;
  /** Trigger reads this to size itself into the measurement loop and to know whether to render as hidden. */
  registerTrigger: (node: HTMLElement | null) => void;
  hiddenItems: OverflowGroupHiddenEntry[];
}

export const OverflowGroupContext = React.createContext<OverflowGroupContextValue | null>(null);

export function useOverflowGroupContext(partName: string): OverflowGroupContextValue {
  const ctx = React.useContext(OverflowGroupContext);
  if (!ctx) {
    throw new Error(`<OverflowGroup.${partName}> must be rendered inside <OverflowGroup.Root>.`);
  }
  return ctx;
}
