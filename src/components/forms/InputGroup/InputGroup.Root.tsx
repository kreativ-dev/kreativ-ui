import * as React from "react";
import {
  InputGroupContext,
  InputGroupContextValue,
  InputGroupItemEntry,
  InputGroupOrientation,
  InputGroupSize,
} from "./InputGroup.context";
import { InputGroupItem } from "./InputGroup.Item";
import { InputGroupAction } from "./InputGroup.Action";
import { hasKuiMeta } from "@splenddev/kreativ-core";

export interface InputGroupRootProps {
  size?: InputGroupSize;
  orientation?: InputGroupOrientation;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;

  asChild?: boolean;

  children: React.ReactNode;
}

export const InputGroupRoot = React.forwardRef<HTMLDivElement, InputGroupRootProps>(
  function InputGroupRoot(
    { size, orientation = "horizontal", disabled = false, invalid = false, required = false, asChild, children },
    ref
  ) {
    const entriesRef = React.useRef<Map<string, InputGroupItemEntry>>(new Map());
    const [registryVersion, forceVersion] = React.useReducer((v: number) => v + 1, 0);

    const registerItemValue = React.useCallback((entry: InputGroupItemEntry) => {
      entriesRef.current.set(entry.itemId, entry);
      forceVersion();
    }, []);

    const unregisterItem = React.useCallback((itemId: string) => {
      entriesRef.current.delete(itemId);
      forceVersion();
    }, []);

    const contextValue = React.useMemo<InputGroupContextValue>(
      () => ({
        size,
        orientation,
        disabled,
        invalid,
        required,
        registerItemValue,
        unregisterItem,
        entriesRef,
        registryVersion,
      }),
      [size, orientation, disabled, invalid, required, registerItemValue, unregisterItem, registryVersion]
    );

    if (process.env.NODE_ENV !== "production") {
      React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        const childType = child.type;
        const isItemOrAction = childType === InputGroupItem || childType === InputGroupAction;
        const meta = hasKuiMeta(childType) ? childType.__kui : undefined;
        const isGroupSlot = meta?.groupSlot === "InputGroup";

        if (!isItemOrAction && !isGroupSlot) {
          console.warn(
            "<InputGroup.Root />: expected direct children to be <InputGroup.Item />, " +
              "<InputGroup.Action />, or an InputGroup-slot part (e.g. <InputGroup.Separator />). " +
              "Other children won't participate in cascade defaults or value collection."
          );
        }
      });
    }

    if (asChild && React.isValidElement(children)) {
      return (
        <InputGroupContext.Provider value={contextValue}>
          {React.cloneElement(children as React.ReactElement<{ ref?: React.Ref<unknown> }>, {
            ref,
          })}
        </InputGroupContext.Provider>
      );
    }

    return (
      <InputGroupContext.Provider value={contextValue}>
        <div ref={ref} data-orientation={orientation} role="group">
          {children}
        </div>
      </InputGroupContext.Provider>
    );
  }
);
