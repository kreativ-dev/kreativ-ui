import type {
  AsyncStatus,
  ErrorBehavior,
  RefetchBehavior,
} from "./AsyncView.types";

/**
 * Which compound slot `AsyncView.Root` should mount, and whether the
 * Content slot should ALSO be mounted alongside it (the "stale"/overlay
 * cases: refetching-keep-content, and error-keep-content-with-prior-content).
 */
export type ResolvedSlot =
  | "loading"
  | "refetching"
  | "empty"
  | "error"
  | "content";

export interface ResolveSlotInput {
  status: AsyncStatus;
  isEmpty: boolean;
  /** Whether content has ever successfully rendered before (tracks across refetch/error cycles). */
  hadContent: boolean;
  refetchBehavior: RefetchBehavior;
  errorBehavior: ErrorBehavior;
}

export interface ResolvedView {
  /** The primary slot to mount. */
  primary: ResolvedSlot;
  /**
   * Whether Content should ALSO be mounted (in addition to `primary`),
   * wrapped in the shared `data-stale` wrapper alongside `primary`'s
   * markup. Only ever true when `primary` is `"refetching"` or
   * `"error"` and there is prior content to keep.
   */
  contentAlso: boolean;
  /**
   * The `data-stale` attribute value to apply to the wrapper around
   * `primary` (and `content`, when `contentAlso` is true). `undefined`
   * when nothing is stale (plain loading/empty/content/replace-content-error).
   */
  staleReason: "refetching" | "error" | undefined;
}

/**
 * Pure decision function — given the current status and behavior
 * settings, decides which slot(s) `AsyncView.Root` renders. Kept
 * independent of React so it's cheaply unit-testable and so the
 * component itself stays a thin wiring layer over this.
 */
export function resolveAsyncView(input: ResolveSlotInput): ResolvedView {
  const { status, isEmpty, hadContent, refetchBehavior, errorBehavior } = input;

  switch (status) {
    case "idle":
    case "loading":
      return { primary: "loading", contentAlso: false, staleReason: undefined };

    case "refetching": {
      if (refetchBehavior === "show-loading") {
        return {
          primary: "loading",
          contentAlso: false,
          staleReason: undefined,
        };
      }
      // "keep-content" (default)
      return {
        primary: "refetching",
        contentAlso: true,
        staleReason: "refetching",
      };
    }

    case "success":
      if (isEmpty) {
        return { primary: "empty", contentAlso: false, staleReason: undefined };
      }
      return { primary: "content", contentAlso: false, staleReason: undefined };

    case "error": {
      // "keep-content" is only meaningful when there's prior content —
      // a first-ever error has nothing to keep, so it always behaves
      // like "replace-content" regardless of the setting.
      const keepContent = errorBehavior === "keep-content" && hadContent;
      return {
        primary: "error",
        contentAlso: keepContent,
        staleReason: keepContent ? "error" : undefined,
      };
    }

    default: {
      // Exhaustiveness guard — AsyncStatus is a closed union, so this
      // branch is unreachable at the type level; the runtime fallback
      // just mirrors the idle/loading case rather than throwing.
      const _exhaustive: never = status;
      void _exhaustive;
      return { primary: "loading", contentAlso: false, staleReason: undefined };
    }
  }
}
