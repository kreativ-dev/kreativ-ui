"use client";

import { GuidedTourRoot } from "./GuidedTourRoot";
import { GuidedTourStep } from "./GuidedTourStep";
import { GuidedTourSpotlight } from "./GuidedTourSpotlight";
import { GuidedTourContent } from "./GuidedTourContent";
import { GuidedTourTitle, GuidedTourDescription } from "./GuidedTourText";
import {
  GuidedTourControls,
  GuidedTourPrevious,
  GuidedTourNext,
  GuidedTourClose,
} from "./GuidedTourControls";
import { GuidedTourArrow } from "./GuidedTourArrow";

/**
 * A guided tour. See {@link GuidedTourRoot} for props and examples.
 *
 * Parts: `GuidedTour.Arrow`, `GuidedTour.Step`, `GuidedTour.Spotlight`, `GuidedTour.Content`, `GuidedTour.Title`,
 * `GuidedTour.Description`, `GuidedTour.Controls`, `GuidedTour.Previous`, `GuidedTour.Next`,
 * `GuidedTour.Close`.
 */
export const GuidedTour = Object.assign(GuidedTourRoot, {
  Arrow: GuidedTourArrow,
  Step: GuidedTourStep,
  Spotlight: GuidedTourSpotlight,
  Content: GuidedTourContent,
  Title: GuidedTourTitle,
  Description: GuidedTourDescription,
  Controls: GuidedTourControls,
  Previous: GuidedTourPrevious,
  Next: GuidedTourNext,
  Close: GuidedTourClose,
});
