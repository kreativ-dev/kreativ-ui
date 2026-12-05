import * as React from "react";
import { useRequiredInputGroupContext } from "./InputGroup.context";
import { hasKuiMeta } from "@splenddev/kreativ-core";

export interface InputGroupActionProps {
  children: React.ReactElement;
}

export const InputGroupAction = React.forwardRef<
  unknown,
  InputGroupActionProps
>(function InputGroupAction({ children }, forwardedRef) {
  useRequiredInputGroupContext("InputGroup.Action");

  if (!React.isValidElement(children)) {
    throw new Error(
      "<InputGroup.Action /> requires exactly one React element child.",
    );
  }

  const child = children as React.ReactElement<Record<string, unknown>>;
  const childType = child.type;

  if (process.env.NODE_ENV !== "production") {
    const meta = hasKuiMeta(childType) ? childType.__kui : undefined;
    if (meta && meta.role && meta.role !== "action") {
      console.warn(
        `<InputGroup.Action />: expected a child with __kui.role "action" (e.g. Button), but ` +
          `received a component with role "${meta.role}". Use <InputGroup.Item /> for form controls ` +
          `whose value should be part of the group's assembled value.`,
      );
    }
  }

  return React.cloneElement(child, { ref: forwardedRef });
});
