import { createContext, useContext } from "react";

import type { ElementPlacement } from "@/types";

export const LightBoxControlsContext = createContext<ElementPlacement | undefined>(
  undefined,
);

export function useLightBoxControlsPlacement() {
  return useContext(LightBoxControlsContext);
}
