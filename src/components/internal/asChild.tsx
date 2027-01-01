"use client";

import * as React from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { isDev } from "@/utils/env";

/**
 * Standard asChild composition: clones the single child element, merging
 * `injectedProps` onto it. The child's own explicit props win over injected
 * defaults (consumer intent takes precedence), except:
 *  - event handlers, which COMPOSE (both fire, child's runs second)
 *  - ref, which composes via composeRefs (both refs get the node)
 *  - className, which concatenates (both classes apply)
 * Matches the asChild contract already used by Form.SubmitButton/ResetButton
 * (cloneElement-based, child's explicit props respected over injected
 * defaults) and Tooltip.Trigger (reads the child's own ref via
 * `child.props.ref`, React 19-style).
 */
export function renderAsChild(
  child: React.ReactNode,
  injectedProps: Record<string, unknown>
): React.ReactElement {
  if (!React.isValidElement(child)) {
    if (isDev()) {
      console.warn(
        "[kreativ-ui/asChild] Expected a single valid React element as a child when asChild is used, but received something else. Rendering nothing."
      );
    }
    return <></>;
  }

  const childProps = child.props as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...injectedProps, ...childProps };

  for (const key of Object.keys(injectedProps)) {
    if (key.startsWith("on") && typeof injectedProps[key] === "function") {
      const injected = injectedProps[key] as (...args: unknown[]) => void;
      const existing = childProps[key] as ((...args: unknown[]) => void) | undefined;
      merged[key] = existing
        ? (...args: unknown[]) => {
            injected(...args);
            existing(...args);
          }
        : injected;
    }
  }

  if (injectedProps.className || childProps.className) {
    merged.className = [injectedProps.className, childProps.className]
      .filter(Boolean)
      .join(" ");
  }

  const childRef = (child as { props: { ref?: React.Ref<unknown> } }).props.ref;
  if (injectedProps.ref || childRef) {
    merged.ref = composeRefs(injectedProps.ref as React.Ref<unknown>, childRef);
  }

  return React.cloneElement(child, merged);
}
