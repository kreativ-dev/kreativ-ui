import type { LoaderAnimation, LoaderRepresentation } from "./Loader.types";

/** Valid `animation` values per representation. The first entry is that representation's default. */
export const VALID_ANIMATIONS: Record<
  LoaderRepresentation,
  readonly LoaderAnimation[]
> = {
  skeleton: ["pulse", "shimmer"],
  spinner: ["none"],
  dots: ["pulse", "fade", "none"],
  progress: ["none"],
  empty: ["none"],
};

/**
 * Clamps a requested animation to what a representation supports.
 * Returns `requested` if valid, otherwise (or when undefined) the representation's first/default entry.
 *
 * @example
 * resolveAnimationFor("skeleton", "fade"); // "pulse"
 * resolveAnimationFor("dots", "fade");     // "fade"
 */
export function resolveAnimationFor(
  representation: LoaderRepresentation,
  requested: LoaderAnimation | undefined,
): LoaderAnimation {
  const valid = VALID_ANIMATIONS[representation];
  return requested && valid.includes(requested) ? requested : valid[0];
}
