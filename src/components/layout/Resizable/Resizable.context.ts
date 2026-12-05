import * as React from "react";
import type { PanelConstraint } from "./Resizable.math";
import type { ResizableDirection } from "./Resizable.types";

/** Internal: what `Resizable.Root` shares with its Panels and Handles. */
export interface ResizableContextValue {
  direction: ResizableDirection;
  disabled: boolean;
  groupId: string;
  panels: PanelConstraint[];
  sizes: number[];
  /** Index of the handle being dragged, or `null`. */
  draggingIndex: number | null;
  isRtl: () => boolean;
  beginDrag: (handleIndex: number) => void;
  dragBy: (handleIndex: number, deltaPx: number) => void;
  endDrag: () => void;
  keyboardStep: (handleIndex: number, dir: 1 | -1, amountPct: number) => void;
  jumpToBound: (handleIndex: number, to: "min" | "max") => void;
  toggleCollapse: (handleIndex: number) => void;
  commit: () => void;
}

export const ResizableContext = React.createContext<ResizableContextValue | null>(null);
/** Position of the current Panel among Root's Panels. */
export const PanelIndexContext = React.createContext(-1);
/** Position of the current Handle among Root's Handles (handle `i` sits between panel `i` and `i + 1`). */
export const HandleIndexContext = React.createContext(-1);

export function useResizableContext(part: string): ResizableContextValue {
  const ctx = React.useContext(ResizableContext);
  if (!ctx) throw new Error(`[kreativ-ui/resizable] <${part}> must be rendered inside <Resizable.Root>.`);
  return ctx;
}

export const panelDomId = (groupId: string, panelId: string) => `${groupId}-panel-${panelId}`;
