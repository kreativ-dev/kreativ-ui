"use client";

import { LightBoxRoot } from "./LightBoxRoot";
import { LightBoxMedia } from "./LightBoxMedia";
import {
  LightBoxControls,
  LightBoxPrevious,
  LightBoxNext,
  LightBoxClose,
} from "./LightBoxControls";
import { LightBoxCounter } from "./LightBoxCounter";
import { LightBoxThumbnailStrip } from "./LightBoxThumbnailStrip";
import { LightBoxCaption } from "./LightBoxCaption";

/**
 * A fullscreen media viewer. See {@link LightBoxRoot} for props and a full example.
 *
 * Parts: `LightBox.Media`, `LightBox.Controls`, `LightBox.Previous`, `LightBox.Next`,
 * `LightBox.Close`, `LightBox.Counter`, `LightBox.ThumbnailStrip`, `LightBox.Caption`.
 */
export const LightBox = Object.assign(LightBoxRoot, {
  Media: LightBoxMedia,
  Controls: LightBoxControls,
  Previous: LightBoxPrevious,
  Next: LightBoxNext,
  Close: LightBoxClose,
  Counter: LightBoxCounter,
  ThumbnailStrip: LightBoxThumbnailStrip,
  Caption: LightBoxCaption,
});
