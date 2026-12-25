"use client";

import { useCallback, useRef, useState } from "react";
import type { AsyncStatus } from "@/components/feedback";

export interface UseAsyncViewState<T> {
  status: AsyncStatus;
  data: T | undefined;
  error: unknown;
}

export interface UseAsyncViewResult<T> extends UseAsyncViewState<T> {
  /**
   * Runs the given async function. Automatically decides whether this
   * is a fresh load (`"loading"`) or a refresh of data you already have
   * (`"refetching"`) — based on whether a successful result has ever
   * been produced before, not on the current `status` alone.
   *
   * This is deliberately the ONE function you call for both the first
   * fetch and every subsequent refresh/retry — you never need to write
   * a separate "load" vs "refetch" function, and you never need to set
   * status manually.
   *
   * Checking prior DATA (not just prior status) is what makes retrying
   * after an error correctly resume as "refetching" rather than
   * "loading": if an error occurs on a refetch, `status` becomes
   * `"error"`, but the last-successful data is still sitting in state —
   * so a subsequent `run()` call still shows `"refetching"`, keeping
   * stale content visible instead of discarding it mid-retry.
   */
  run: (fn: () => Promise<T>) => Promise<void>;
  /** Resets to `"idle"` with no data/error — rarely needed, mainly for unmount/param-change cleanup. */
  reset: () => void;
}

/**
 * Pairs with {@link AsyncView}: tracks `status`/`data`/`error` and
 * exposes a single `run()` entry point instead of requiring separate
 * load/refetch functions.
 *
 * @example
 * ```tsx
 * const { status, data, error, run } = useAsyncView<Profile>();
 *
 * useEffect(() => {
 *   run(() => fetchProfile(userId));
 * }, [userId]);
 *
 * <AsyncView status={status} error={error} isEmpty={data === null} onRetry={() => run(() => fetchProfile(userId))}>
 *   <ProfileCard user={data!} />
 * </AsyncView>
 * ```
 */
export function useAsyncView<T>(): UseAsyncViewResult<T> {
  const [state, setState] = useState<UseAsyncViewState<T>>({
    status: "idle",
    data: undefined,
    error: undefined,
  });

  // Tracked outside state so `run()` can read the latest value
  // synchronously without a stale closure, and so it reflects data
  // existence rather than the (possibly "error") current status.
  const hasDataRef = useRef(false);

  const run = useCallback(async (fn: () => Promise<T>) => {
    setState((prev) => ({
      ...prev,
      // The fix: branch on whether we HAVE DATA, not on whether the
      // current status happens to be "success". If a previous fetch
      // succeeded and a later refetch then failed, status is "error"
      // but hasDataRef is still true — so this still resolves to
      // "refetching", not "loading", on the next run() call (e.g. the
      // user clicking AsyncView.ReloadButton after a failed refresh).
      status: hasDataRef.current ? "refetching" : "loading",
    }));

    try {
      const data = await fn();
      hasDataRef.current = true;
      setState({ status: "success", data, error: undefined });
    } catch (error) {
      // data/hasDataRef intentionally left untouched here — an error
      // never clears previously-held data, which is exactly what lets
      // errorBehavior="keep-content" and the refetching-after-error
      // case above work.
      setState((prev) => ({ ...prev, status: "error", error }));
    }
  }, []);

  const reset = useCallback(() => {
    hasDataRef.current = false;
    setState({ status: "idle", data: undefined, error: undefined });
  }, []);

  return { ...state, run, reset };
}
