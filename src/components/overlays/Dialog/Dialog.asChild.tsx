"use client";

import { Children, cloneElement, isValidElement } from "react";
import type { CSSProperties, ReactElement, ReactNode, Ref } from "react";
import { composeRefs } from "@splenddev/kreativ-core";

type AnyProps = Record<string, unknown> & {
  onClick?: (event: never) => void;
  className?: string;
  style?: CSSProperties;
};

/**
 * Compose Dialog's props onto a single consumer-supplied child (the `asChild` pattern).
 *
 * - The child's own props are kept; Dialog's props fill in around them.
 * - `onClick` handlers are both called, the child's first.
 * - `className` is joined and `style` is shallow-merged.
 * - Refs are composed (React 19: the child's ref is read from `child.props.ref`).
 *
 * @internal Swap for the repo's shared Slot/asChild helper if one exists.
 */
export function composeOntoChild(
  children: ReactNode,
  injected: AnyProps,
  refs: Array<Ref<HTMLElement> | undefined>,
  part: string,
): ReactElement {
  const only = Children.only(children);
  if (!isValidElement<AnyProps & { ref?: Ref<HTMLElement> }>(only)) {
    throw new Error(
      `<${part} asChild> expects a single React element as its child.`,
    );
  }
  const childProps = only.props;
  const {
    onClick: injectedClick,
    className: injectedClass,
    style: injectedStyle,
    ...rest
  } = injected;

  return cloneElement(only, {
    ...rest,
    ...childProps,
    className:
      [injectedClass, childProps.className].filter(Boolean).join(" ") ||
      undefined,
    style:
      injectedStyle || childProps.style
        ? { ...injectedStyle, ...childProps.style }
        : undefined,
    onClick: (event: never) => {
      (childProps.onClick as ((e: never) => void) | undefined)?.(event);
      (injectedClick as ((e: never) => void) | undefined)?.(event);
    },
    ref: composeRefs<HTMLElement>(childProps.ref, ...refs),
  } as never);
}
