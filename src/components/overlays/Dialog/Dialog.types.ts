/** Widths a dialog can have. Which dimension it controls depends on `placement`. */
export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";
export const DIALOG_SIZES: readonly DialogSize[] = [
  "sm",
  "md",
  "lg",
  "xl",
  "full",
];

/**
 * Placements the recipe styles. `placement` is an open string, so themes may add more through
 * `extendRecipes`.
 *
 * - `responsive` — the modal default: a bottom sheet on small screens, centered from `sm` up.
 * - `center` — centered at every screen size.
 * - `top` / `bottom` — a full-width sheet docked to that edge.
 * - `left` / `right` — a drawer docked to that edge (`right` is the drawer default).
 * - `fullscreen` — covers the viewport (used by LightBox).
 */
export type DialogPlacement =
  | "responsive"
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "fullscreen";
