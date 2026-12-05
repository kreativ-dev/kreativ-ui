import { Children, isValidElement, type ReactNode } from "react";

const MARK = Symbol.for("kui.select.item");

export function markSelectItem<T extends object>(component: T): T {
  (component as unknown as Record<symbol, boolean>)[MARK] = true;
  return component;
}

function isSelectItemType(type: unknown): boolean {
  return (
    (typeof type === "function" ||
      (typeof type === "object" && type !== null)) &&
    (type as unknown as Record<symbol, boolean>)[MARK] === true
  );
}

export interface CollectedItem {
  label: ReactNode;
  disabled: boolean;
}

export function collectItems(
  node: ReactNode,
  out = new Map<string, CollectedItem>(),
) {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as {
      children?: ReactNode;
      value?: string;
      disabled?: boolean;
    };
    if (isSelectItemType(child.type)) {
      out.set(props.value as string, {
        label: props.children,
        disabled: Boolean(props.disabled),
      });
      return;
    }
    if (props.children) collectItems(props.children, out);
  });
  return out;
}
