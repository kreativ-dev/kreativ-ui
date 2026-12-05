import * as React from "react";
import { InputGroupContextValue, useRequiredInputGroupContext } from "./InputGroup.context";

export interface InputGroupValuesResult<T = unknown> {
  /** Values in JSX/mount order, regardless of naming. */
  positional: T[];
  /**
   * Values keyed by each Item's `name`. Populated ONLY when every
   * registered Item has a name — if any Item is missing `name` while
   * others have it, `keyed` is `null` entirely (not partially
   * populated), and a dev-mode warning fires flagging the mixed-
   * naming state.
   */
  keyed: Record<string, T> | null;
}

/**
 * Reads all Item values together — fills the real gap every consumer
 * would otherwise hand-roll ("collect N controlled values into one
 * object/tuple"). Items passively register their value into Root's
 * context on mount/change (Root observes but never drives); this
 * hook is the read side of that registry.
 *
 * Order is derived by sorting registered entries by the order their
 * itemId (a useId-based string) was first inserted into the
 * registry's Map — Map iteration order is insertion order, which for
 * mounted-in-JSX-order children matches JSX order.
 */
export function useInputGroupValues<T = unknown>(): InputGroupValuesResult<T> {
  const ctx: InputGroupContextValue = useRequiredInputGroupContext("useInputGroupValues");

  // registryVersion is read here purely to force this hook to
  // re-run/re-render on every register/unregister — the actual data
  // comes from the ref, not from registryVersion's value itself.
  void ctx.registryVersion;

  return React.useMemo(() => {
    const entries = Array.from(ctx.entriesRef.current.values());

    const positional = entries.map((entry) => entry.value as T);

    const everyEntryNamed = entries.length > 0 && entries.every((entry) => Boolean(entry.name));
    const someEntryNamed = entries.some((entry) => Boolean(entry.name));

    if (someEntryNamed && !everyEntryNamed && process.env.NODE_ENV !== "production") {
      console.warn(
        "useInputGroupValues(): some <InputGroup.Item /> children have a `name` and others don't. " +
          "Keyed access is unavailable for this group until every Item is named — falling back to " +
          "positional-only access. Add a `name` to every Item in this group to enable keyed access."
      );
    }

    const keyed = everyEntryNamed
      ? entries.reduce<Record<string, T>>((acc, entry) => {
          acc[entry.name as string] = entry.value as T;
          return acc;
        }, {})
      : null;

    return { positional, keyed };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.registryVersion]);
}
