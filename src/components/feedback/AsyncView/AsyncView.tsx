"use client";

import * as React from "react";
import { EmptyState } from "./primitives";
import { resolveAsyncView } from "./AsyncView.resolve";
import type {
  AsyncViewContextValue,
  AsyncViewErrorRenderer,
  AsyncViewProps,
} from "./AsyncView.types";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { Loader } from "../Loader";
import { Feedback } from "../Feedback";

const AsyncViewContext = React.createContext<AsyncViewContextValue | null>(
  null,
);

function useAsyncViewContext(partName: string): AsyncViewContextValue {
  const ctx = React.useContext(AsyncViewContext);
  if (!ctx) {
    throw new Error(
      `AsyncView.${partName} must be rendered inside an AsyncView.Root.`,
    );
  }
  return ctx;
}

interface AsyncViewRootProps extends AsyncViewProps {
  className?: string;
}

/**
 * Orchestrates which of its compound children render, based on the
 * current async `status`. Composes {@link Loader}, {@link EmptyState}
 * and {@link Feedback} for its default slots rather than implementing
 * its own loading/empty/error visuals.
 *
 * @example
 * ```tsx
 * <AsyncView.Root status={status} error={error} isEmpty={data === null} onRetry={refetch}>
 *   <AsyncView.Loading>...</AsyncView.Loading>
 *   <AsyncView.Refetching>...</AsyncView.Refetching>
 *   <AsyncView.Empty>...</AsyncView.Empty>
 *   <AsyncView.Error>...</AsyncView.Error>
 *   <AsyncView.Content>...</AsyncView.Content>
 * </AsyncView.Root>
 * ```
 */
function AsyncViewRootImpl(
  {
    status,
    error,
    isEmpty = false,
    onRetry,
    refetchBehavior = "keep-content",
    errorBehavior = "replace-content",
    loadingSlot,
    refetchingSlot,
    emptySlot,
    errorSlot,
    children,
    className,
  }: AsyncViewRootProps,
  ref: React.Ref<HTMLDivElement>,
) {
  const hadContentRef = React.useRef(false);
  if (status === "success" && !isEmpty) {
    hadContentRef.current = true;
  }

  const resolved = resolveAsyncView({
    status,
    isEmpty,
    hadContent: hadContentRef.current,
    refetchBehavior,
    errorBehavior,
  });

  const contextValue: AsyncViewContextValue = {
    status,
    error,
    isEmpty,
    hadContent: hadContentRef.current,
    isRetrying: status === "loading" || status === "refetching",
    retry: onRetry,
  };

  const slots = partitionSlots(children);

  const showPrimary = (() => {
    switch (resolved.primary) {
      case "loading":
        return slots.loading ?? loadingSlot ?? defaultLoadingSlot(children);
      case "refetching":
        return slots.refetching ?? refetchingSlot ?? defaultRefetchingSlot();
      case "empty":
        return slots.empty ?? emptySlot ?? defaultEmptySlot();
      case "error":
        return resolveErrorSlot(
          slots.error ?? errorSlot,
          error,
          onRetry,
          resolved.contentAlso,
        );
      case "content":
        return slots.content ?? children;
    }
  })();

  const showContentToo = resolved.contentAlso
    ? (slots.content ?? children)
    : null;

  return (
    <AsyncViewContext.Provider value={contextValue}>
      <div ref={ref} className={className} data-kui="async-view">
        {resolved.staleReason ? (
          <div data-stale={resolved.staleReason}>
            {showContentToo}
            {showPrimary}
          </div>
        ) : (
          showPrimary
        )}
      </div>
    </AsyncViewContext.Provider>
  );
}

const AsyncViewRoot = createComponent<AsyncViewRootProps, HTMLDivElement>({
  displayName: "AsyncView.Root",
  __kui: {
    role: "display",

    skeleton: "preserve",

    video: { id: "async-view", safe: false },
  },
  render: AsyncViewRootImpl,
});

interface SlotProps {
  children?: React.ReactNode;
}

function makeSlotPart(name: string) {
  return createComponent<SlotProps, HTMLDivElement>({
    displayName: `AsyncView.${name}`,
    __kui: { groupSlot: "AsyncView" },
    render: ({ children }, ref) => (
      <div ref={ref} style={{ display: "contents" }}>
        {children}
      </div>
    ),
  });
}

const AsyncViewLoading = makeSlotPart("Loading");
const AsyncViewRefetching = makeSlotPart("Refetching");
const AsyncViewEmpty = makeSlotPart("Empty");
const AsyncViewContent = makeSlotPart("Content");

interface ErrorSlotProps {
  children?: React.ReactNode | AsyncViewErrorRenderer;
}
const AsyncViewError = createComponent<ErrorSlotProps, HTMLDivElement>({
  displayName: "AsyncView.Error",
  __kui: { groupSlot: "AsyncView" },
  render: ({ children }, _ref) => (
    <>{typeof children === "function" ? null : children}</>
  ),
});

interface ReloadButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> {
  children?: React.ReactNode;
}

/**
 * A retry trigger wired to the enclosing `AsyncView.Root`'s `onRetry`.
 * Disabled while a retry is already in flight (`status` is `"loading"`
 * or `"refetching"`) so it can't be double-fired. Renders as a real
 * {@link Button} internally — pass `variant`/`size`/etc. through as you
 * would to Button.
 *
 * Falls back to an icon-only reload glyph with a visually-hidden
 * "Reload" label when no `children` are given.
 *
 * @example
 * ```tsx
 * <AsyncView.ReloadButton>Try again</AsyncView.ReloadButton>
 * <AsyncView.ReloadButton variant="outline" size="sm" />
 * ```
 */
function AsyncViewReloadButtonImpl(
  { children, ...buttonProps }: ReloadButtonProps,
  ref: React.Ref<HTMLButtonElement>,
) {
  const { retry, isRetrying } = useAsyncViewContext("ReloadButton");

  return (
    <button
      ref={ref}
      type="button"
      data-kui="button"
      disabled={isRetrying || !retry}
      onClick={() => retry?.()}
      {...buttonProps}
    >
      {children ?? (
        <>
          <span aria-hidden="true">&#8635;</span>
          <span
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
            }}
          >
            Reload
          </span>
        </>
      )}
    </button>
  );
}

const AsyncViewReloadButton = createComponent<
  ReloadButtonProps,
  HTMLButtonElement
>({
  displayName: "AsyncView.ReloadButton",
  __kui: {
    role: "action",
    video: { id: "async-view-reload-button", safe: false },
  },
  render: AsyncViewReloadButtonImpl,
});

interface PartitionedSlots {
  loading?: React.ReactNode;
  refetching?: React.ReactNode;
  empty?: React.ReactNode;
  error?: React.ReactNode | AsyncViewErrorRenderer;
  content?: React.ReactNode;
}

function partitionSlots(children: React.ReactNode): PartitionedSlots {
  const slots: PartitionedSlots = {};

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const type = child.type as { displayName?: string };
    switch (type?.displayName) {
      case "AsyncView.Loading":
        slots.loading = (child.props as SlotProps).children;
        break;
      case "AsyncView.Refetching":
        slots.refetching = (child.props as SlotProps).children;
        break;
      case "AsyncView.Empty":
        slots.empty = (child.props as SlotProps).children;
        break;
      case "AsyncView.Error":
        slots.error = (child.props as ErrorSlotProps).children;
        break;
      case "AsyncView.Content":
        slots.content = (child.props as SlotProps).children;
        break;
      default:
        break;
    }
  });

  return slots;
}

function defaultLoadingSlot(children: React.ReactNode): React.ReactNode {
  return (
    <Loader loading representation="skeleton">
      <Loader.Item>{children}</Loader.Item>
    </Loader>
  );
}

function defaultRefetchingSlot(): React.ReactNode {
  return <Loader loading representation="spinner" />;
}

function defaultEmptySlot(): React.ReactNode {
  return <EmptyState title="No data" />;
}

function resolveErrorSlot(
  slot: React.ReactNode | AsyncViewErrorRenderer | undefined,
  error: unknown,
  retry: (() => void) | undefined,
  hadContent: boolean,
): React.ReactNode {
  if (typeof slot === "function") {
    return (slot as AsyncViewErrorRenderer)(error, retry, hadContent);
  }
  if (slot !== undefined) {
    return slot;
  }
  return (
    <Feedback
      status="error"
      presentation={hadContent ? "banner" : "centered"}
      title="Something went wrong"
      description={error instanceof Error ? error.message : String(error ?? "")}
      action={
        retry ? (
          <AsyncViewReloadButton>Try again</AsyncViewReloadButton>
        ) : undefined
      }
    />
  );
}

/**
 * Flat usage — no slot overrides, children are the success content, all
 * defaults apply. Equivalent to `<AsyncView.Root>{children}</AsyncView.Root>`
 * with no `AsyncView.Loading`/`.Refetching`/etc. children present, so
 * every slot falls back to its default implementation.
 *
 * @example
 * ```tsx
 * <AsyncView status={status} error={error} isEmpty={!data} onRetry={refetch}>
 *   <ProfileCard user={data} />
 * </AsyncView>
 * ```
 */
const AsyncViewFlat = createComponent<AsyncViewRootProps, HTMLDivElement>({
  displayName: "AsyncView",
  __kui: AsyncViewRoot.__kui,
  render: AsyncViewRootImpl,
});

export const AsyncView = Object.assign(AsyncViewFlat, {
  Root: AsyncViewRoot,
  Loading: AsyncViewLoading,
  Refetching: AsyncViewRefetching,
  Empty: AsyncViewEmpty,
  Error: AsyncViewError,
  Content: AsyncViewContent,
  ReloadButton: AsyncViewReloadButton,
});
