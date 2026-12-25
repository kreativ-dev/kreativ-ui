"use client";
import { createContext, useContext } from "react";
import type { FeedbackPresentation, FeedbackStatus } from "./Feedback.types";

/** State shared from `Feedback.Root` to its parts. */
export interface FeedbackContextValue {
  status: FeedbackStatus;
  presentation: FeedbackPresentation;
  /** Dismisses the Feedback (updates internal state when uncontrolled, then notifies callbacks). */
  dismiss: () => void;
}

export const FeedbackContext = createContext<FeedbackContextValue | null>(null);

/** Reads Root state; throws when a part is rendered outside `Feedback.Root`. */
export function useFeedbackContext(part: string): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error(`Feedback.${part} must be rendered inside Feedback.Root`);
  return ctx;
}
