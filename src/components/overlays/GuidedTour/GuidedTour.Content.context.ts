"use client";

import { createContext, useContext } from "react";
import type { RefObject, CSSProperties } from "react";

export type ArrowSide = "top" | "bottom" | "left" | "right";

interface GuidedTourContentContextValue {
  arrowRef: RefObject<HTMLDivElement | null>;
  arrowStyle: CSSProperties;
  arrowSide: ArrowSide;
  hideArrow: boolean;
}

export const GuidedTourContentContext =
  createContext<GuidedTourContentContextValue | null>(null);

export function useGuidedTourContent(part = "GuidedTour.Arrow") {
  const context = useContext(GuidedTourContentContext);

  if (!context) {
    throw new Error(`<${part}> must be rendered inside <GuidedTour.Content>.`);
  }

  return context;
}
