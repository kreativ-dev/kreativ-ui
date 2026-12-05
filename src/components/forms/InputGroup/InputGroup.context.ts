import * as React from "react";

export type InputGroupSize = "sm" | "md" | "lg";
export type InputGroupOrientation = "horizontal" | "vertical";

export interface InputGroupCascadeDefaults {
  size?: InputGroupSize;
  orientation?: InputGroupOrientation;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
}

export interface InputGroupItemEntry {
  itemId: string;
  name?: string;
  value: unknown;
}

export interface InputGroupContextValue extends InputGroupCascadeDefaults {
  registerItemValue: (entry: InputGroupItemEntry) => void;
  unregisterItem: (itemId: string) => void;
  entriesRef: React.RefObject<Map<string, InputGroupItemEntry>>;
  registryVersion: number;
}

export const InputGroupContext =
  React.createContext<InputGroupContextValue | null>(null);

export function useInputGroupContext(): InputGroupContextValue | null {
  return React.useContext(InputGroupContext);
}

export function useRequiredInputGroupContext(
  partName: string,
): InputGroupContextValue {
  const ctx = useInputGroupContext();
  if (!ctx) {
    throw new Error(
      `<${partName} /> must be rendered inside <InputGroup> or <InputGroup.Root>.`,
    );
  }
  return ctx;
}
