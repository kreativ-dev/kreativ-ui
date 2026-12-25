"use client";
import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { Dots } from "./Dots";
import { LoaderProgress } from "./LoaderProgress";
import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";
import { LoaderContext, useLoaderContext } from "./Loader.context";
import { generateSkeleton } from "./Loader.generateSkeleton";
import { resolveAnimationFor } from "./Loader.animation";
import type {
  Bounds,
  LoaderItemProps,
  LoaderProps,
  LoaderRepresentation,
} from "./Loader.types";

/**
 * Provides shared loading config to every `Loader.Item` below it. Renders no DOM.
 *
 * @example
 * <Loader loading={isLoading} representation="skeleton" animation="shimmer">
 *   <Loader.Item>
 *      <ProfileCard user={user} />
 *   </Loader.Item>
 * </Loader>
 */
function LoaderRoot({
  loading = true,
  representation = "skeleton",
  animation = "pulse",
  children,
}: LoaderProps) {
  const value = useMemo(
    () => ({ loading, representation, animation }),
    [loading, representation, animation],
  );
  return (
    <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>
  );
}

/** Tracks the last measured size of a single content element so loading placeholders can reserve its space. */
function useMeasuredBounds() {
  const [bounds, setBounds] = useState<Bounds | undefined>();
  const elRef = useRef<Element | null>(null);
  const roRef = useRef<ResizeObserver | null>(null);

  const attach = useCallback((el: Element | null) => {
    if (!el || el === elRef.current) return;
    roRef.current?.disconnect();
    elRef.current = el;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setBounds((p) =>
          p && p.width === r.width && p.height === r.height
            ? p
            : { width: r.width, height: r.height },
        );
      }
    };
    read();
    if (typeof ResizeObserver !== "undefined") {
      roRef.current = new ResizeObserver(read);
      roRef.current.observe(el);
    }
  }, []);

  useEffect(() => () => roRef.current?.disconnect(), []);
  return { bounds, attach };
}

function renderRepresentation(
  rep: LoaderRepresentation,
  children: ReactNode,
  options: Record<string, unknown> | undefined,
  skeleton: ReactNode,
  bounds: Bounds | undefined,
): ReactNode {
  switch (rep) {
    case "spinner":
      return <Spinner {...options} />;
    case "dots":
      return <Dots {...options} />;
    case "progress":
      return <LoaderProgress {...options} />;
    case "empty":
      return <div data-kui-loader-empty="" />;
    default:
      if (skeleton !== undefined) return skeleton;
      if (options && Object.keys(options).length > 0)
        return <Skeleton {...options} />;
      return generateSkeleton(children, bounds);
  }
}

/**
 * Wraps real content and decides what to show in its place while loading.
 *
 * - Not loading → children render untouched, no wrapper DOM. If there is exactly one
 *   element child, Item observes its size so the loading state can reserve that space.
 * - Loading → a wrapper (`aria-busy`) holding the `aria-hidden` placeholder plus an
 *   sr-only `label`. Real children are NOT mounted while loading.
 * - `ref` and wrapper props only apply while loading.
 *
 * `loading`, `representation` and `animation` fall back to the surrounding `Loader`.
 * `options` is typed by `representation`. `skeleton` replaces auto-generation entirely.
 */
const LoaderItem = createComponent<LoaderItemProps, HTMLDivElement>({
  displayName: "Loader.Item",
  __kui: { role: "display", skeleton: "preserve", groupSlot: "Loader" },
  render: (props, ref) => {
    const p = props as LoaderItemProps & {
      options?: Record<string, unknown>;
      skeleton?: ReactNode;
    };
    const ctx = useLoaderContext();
    const { theme } = useTheme();
    const { bounds, attach } = useMeasuredBounds();

    const {
      loading = ctx.loading,
      representation = ctx.representation,
      animation = ctx.animation,
      options,
      skeleton,
      label,
      children,
      className,
      style,
      ...rest
    } = p;

    if (!loading) {
      const only = Children.toArray(children);
      const child = only.length === 1 ? only[0] : null;
      if (isValidElement(child) && child.type !== Fragment) {
        const el = child as ReactElement<{ ref?: React.Ref<unknown> }>;
        return cloneElement(el, {
          ref: composeRefs(el.props.ref, attach),
        } as object);
      }
      return <>{children}</>;
    }

    const resolved = resolveAnimationFor(representation, animation);
    const srLabel = label ?? (options as { label?: string } | undefined)?.label;
    const sized =
      representation !== "skeleton" && bounds
        ? { width: bounds.width, height: bounds.height }
        : undefined;

    return (
      <LoaderContext.Provider
        value={{ loading, representation, animation: resolved }}
      >
        <div
          ref={ref}
          aria-busy="true"
          data-kui-loader-item=""
          data-representation={representation}
          data-animation={resolved}
          className={cn(
            resolveRecipe(theme.recipes.LoaderItem, { representation }),
            className,
          )}
          style={{ ...sized, ...style }}
          {...rest}
        >
          {srLabel && <span className="sr-only">{srLabel}</span>}
          <div aria-hidden="true" className="contents">
            {renderRepresentation(
              representation,
              children,
              options,
              skeleton,
              bounds,
            )}
          </div>
        </div>
      </LoaderContext.Provider>
    );
  },
});

/** Generic loading-state system. See `Loader.Item`.
 *  Provides shared loading config to every `Loader.Item` below it. Renders no DOM.
 *
 * @example
 * <Loader loading={isLoading} representation="skeleton" animation="shimmer">
 *   <Loader.Item>
 *      <ProfileCard user={user} />
 *   </Loader.Item>
 * </Loader>
 */
export const Loader = Object.assign(LoaderRoot, {
  /**
   * Wraps real content and decides what to show in its place while loading.
   *
   * - Not loading → children render untouched, no wrapper DOM. If there is exactly one
   *   element child, Item observes its size so the loading state can reserve that space.
   * - Loading → a wrapper (`aria-busy`) holding the `aria-hidden` placeholder plus an
   *   sr-only `label`. Real children are NOT mounted while loading.
   * - `ref` and wrapper props only apply while loading.
   *
   * `loading`, `representation` and `animation` fall back to the surrounding `Loader`.
   * `options` is typed by `representation`. `skeleton` replaces auto-generation entirely.
   */
  Item: LoaderItem,
});
