import type { ReactNode } from "react";

/**
 * The lifecycle state an async operation (typically a data fetch) can be in.
 *
 * Note there is deliberately no `"empty"` member here — emptiness is a
 * judgment about the *shape* of successfully-loaded data (an empty array,
 * a null result), which only the consumer can determine. It's expressed
 * via the separate {@link AsyncViewProps.isEmpty} prop instead, consulted
 * only when `status` is `"success"`.
 */
export type AsyncStatus =
  | "idle"
  | "loading"
  | "refetching"
  | "success"
  | "error";

/**
 * Controls what happens to previously-rendered content when a refetch
 * (a `"refetching"` status following prior success) occurs.
 *
 * - `"keep-content"` (default) — the success content stays mounted while
 *   refetching, wrapped with `data-stale="refetching"` so you can style it
 *   (e.g. dim it slightly) without losing scroll position or remounting.
 * - `"show-loading"` — switches to the Loading slot instead, same as a
 *   first load. Use this when stale data would be actively misleading
 *   (e.g. the user changed a filter and the old rows no longer apply).
 */
export type RefetchBehavior = "keep-content" | "show-loading";

/**
 * Controls what happens to previously-rendered content when an error
 * occurs after there was already content on screen (i.e. an error
 * following `"success"` or `"refetching"`, not a first-load error).
 *
 * - `"replace-content"` (default) — the Error slot fully replaces
 *   whatever was there, same as a first-load error.
 * - `"keep-content"` — the success content stays mounted (wrapped with
 *   `data-stale="error"`) and the Error slot renders *on top of it*
 *   instead of replacing it. Useful for a failed background
 *   refresh/poll that shouldn't blow away data the user is looking at.
 *
 * Only meaningful when there is prior content to keep. A first-ever
 * error (no prior success) always behaves like `"replace-content"`,
 * regardless of this setting, since there is nothing to keep.
 */
export type ErrorBehavior = "replace-content" | "keep-content";

/**
 * Render-prop signature for a custom error slot.
 *
 * @param error - the error value passed to `AsyncView`.
 * @param retry - re-runs the operation; forwards `onRetry`. Omitted if
 *   no `onRetry` was provided.
 * @param hadContent - `true` when success content is also mounted
 *   underneath (i.e. `errorBehavior="keep-content"` applied). Use this
 *   to choose banner/overlay styling over a full-page takeover.
 */
export type AsyncViewErrorRenderer = (
  error: unknown,
  retry: (() => void) | undefined,
  hadContent: boolean,
) => ReactNode;

export interface AsyncViewProps {
  /** Current lifecycle status of the async operation. */
  status: AsyncStatus;
  /** The error value, if `status` is `"error"`. Passed through to the error slot. */
  error?: unknown;
  /**
   * Whether the successfully-loaded data is empty (e.g. an empty array,
   * a null result). Only consulted when `status === "success"`; ignored
   * for every other status.
   */
  isEmpty?: boolean;
  /** Re-runs the operation. Wired to the default error slot's retry action and to `AsyncView.ReloadButton`. */
  onRetry?: () => void;

  /** @default "keep-content" */
  refetchBehavior?: RefetchBehavior;
  /** @default "replace-content" */
  errorBehavior?: ErrorBehavior;

  /** Overrides the default Loading slot. */
  loadingSlot?: ReactNode;
  /** Overrides the default Refetching slot (rendered inside the auto-applied `data-stale` wrapper). */
  refetchingSlot?: ReactNode;
  /** Overrides the default Empty slot. */
  emptySlot?: ReactNode;
  /** Overrides the default Error slot. Accepts a node or a render-prop receiving `(error, retry, hadContent)`. */
  errorSlot?: ReactNode | AsyncViewErrorRenderer;

  /** The success content. */
  children: ReactNode;
}

/**
 * Context shared between `AsyncView.Root` and its compound parts
 * (`Loading`/`Refetching`/`Empty`/`Error`/`Content`/`ReloadButton`).
 * Not exported for direct consumer use — parts read it internally.
 */
export interface AsyncViewContextValue {
  status: AsyncStatus;
  error: unknown;
  isEmpty: boolean;
  hadContent: boolean;
  isRetrying: boolean;
  retry: (() => void) | undefined;
}
