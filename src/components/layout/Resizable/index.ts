import { ResizableRoot, ResizablePanel, ResizableHandle } from "./Resizable";
import { ResizableBox } from "./Resizable.Box";

/**
 * Resizable — split layouts (panel groups) and single-element resizing.
 *
 * - `Resizable.Root` / `.Panel` / `.Handle` — panel group.
 * - `Resizable.Box` — drag a single element's edges or corners.
 */
export const Resizable = {
  Root: ResizableRoot,
  Panel: ResizablePanel,
  Handle: ResizableHandle,
  Box: ResizableBox,
};

export type {
  ResizableBoxEdge,
  ResizableBoxProps,
  ResizableBoxSize,
  ResizableDirection,
  ResizableHandleProps,
  ResizablePanelProps,
  ResizableRootProps,
} from "./Resizable.types";
