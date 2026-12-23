"use client";

import type { ReactNode } from "react";

import { OverlayPortal } from "../overlay/OverlayPortal";
import { useDialogContext } from "./Dialog.context";

export interface DialogPortalProps {
  /** Usually `<Dialog.Overlay />` followed by `<Dialog.Content>`. */
  children?: ReactNode;
  /**
   * Keep the children mounted while the dialog is closed (useful for exit animations or to
   * preserve internal state). Closed children are rendered but stay out of sight until you style them.
   * @default false
   */
  forceMount?: boolean;
}

/**
 * Renders the dialog's Overlay and Content into the shared overlay root, so they inherit the
 * theme's CSS variables and layer correctly above the page. Children are mounted only while the
 * dialog is open, unless `forceMount` is set.
 *
 * Renders no DOM of its own.
 */
export function DialogPortal({
  children,
  forceMount = false,
}: DialogPortalProps) {
  const { open } = useDialogContext("Dialog.Portal");
  if (!open && !forceMount) return null;
  return <OverlayPortal layer="modal">{children}</OverlayPortal>;
}

DialogPortal.displayName = "Dialog.Portal";
