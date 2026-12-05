import * as React from "react";
import {
  InputGroupSize,
  useRequiredInputGroupContext,
} from "./InputGroup.context";
import { hasKuiMeta } from "@splenddev/kreativ-core";

export interface InputGroupItemProps {
  name?: string;

  size?: InputGroupSize;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;

  children: React.ReactElement;
}

export const InputGroupItem = React.forwardRef<unknown, InputGroupItemProps>(
  function InputGroupItem(
    { name, size, disabled, invalid, required, children },
    forwardedRef,
  ) {
    const ctx = useRequiredInputGroupContext("InputGroup.Item");
    const itemId = React.useId();

    if (!React.isValidElement(children)) {
      throw new Error(
        "<InputGroup.Item /> requires exactly one React element child.",
      );
    }

    const child = children as React.ReactElement<Record<string, unknown>>;
    const childType = child.type;

    if (process.env.NODE_ENV !== "production") {
      const meta = hasKuiMeta(childType) ? childType.__kui : undefined;
      if (meta && meta.role && meta.role !== "formControl") {
        console.warn(
          `<InputGroup.Item />: expected a child with __kui.role "formControl", but received a ` +
            `component with role "${meta.role}". InputGroup.Item is meant to wrap form controls ` +
            `(Input, Select, etc.) — use <InputGroup.Action /> for non-value-bearing action children ` +
            `like a clear button or visibility toggle.`,
        );
      }
    }

    const resolvedSize = size ?? ctx.size;
    const resolvedDisabled = disabled ?? ctx.disabled;
    const resolvedInvalid = invalid ?? ctx.invalid;
    const resolvedRequired = required ?? ctx.required;

    const childValue = child.props.value;
    const existingOnValueChange = child.props.onValueChange as
      | ((value: unknown) => void)
      | undefined;

    React.useEffect(() => {
      ctx.registerItemValue({ itemId, name, value: childValue });
      return () => ctx.unregisterItem(itemId);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [itemId, name, childValue]);

    const handleValueChange = React.useCallback(
      (value: unknown) => {
        existingOnValueChange?.(value);
        ctx.registerItemValue({ itemId, name, value });
      },
      [existingOnValueChange, ctx, itemId, name],
    );

    return React.cloneElement(child, {
      size: resolvedSize,
      disabled: resolvedDisabled,
      "aria-invalid": resolvedInvalid || undefined,
      "aria-required": resolvedRequired || undefined,
      onValueChange: handleValueChange,
      ref: forwardedRef,
    });
  },
);
