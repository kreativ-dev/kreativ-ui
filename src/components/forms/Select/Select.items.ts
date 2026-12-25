import { Children, isValidElement, type ReactNode } from "react";

const ITEM_MARK = Symbol.for("kui.select.item");
const GROUP_MARK = Symbol.for("kui.select.group");

export function markSelectItem<T extends object>(component: T): T {
  (component as unknown as Record<symbol, boolean>)[ITEM_MARK] = true;
  return component;
}

export function markSelectGroup<T extends object>(component: T): T {
  (component as unknown as Record<symbol, boolean>)[GROUP_MARK] = true;
  return component;
}

function hasMark(type: unknown, mark: symbol): boolean {
  return (
    (typeof type === "function" ||
      (typeof type === "object" && type !== null)) &&
    (type as unknown as Record<symbol, boolean>)[mark] === true
  );
}

export interface CollectedItem {
  label: ReactNode;
  disabled: boolean;
}

export function collectItems(
  node: ReactNode,
  out = new Map<string, CollectedItem>(),
  inheritedDisabled = false,
) {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;

    const props = child.props as {
      children?: ReactNode;
      value?: string;
      disabled?: boolean;
      selectedLabel?: ReactNode;
    };

    if (hasMark(child.type, ITEM_MARK)) {
      if (props.value === undefined) return;

      out.set(props.value, {
        label: props.selectedLabel ?? props.children,
        disabled: inheritedDisabled || Boolean(props.disabled),
      });

      return;
    }

    const groupDisabled =
      inheritedDisabled ||
      (hasMark(child.type, GROUP_MARK) && Boolean(props.disabled));

    if (props.children != null) {
      collectItems(props.children, out, groupDisabled);
    }
  });

  return out;
}
