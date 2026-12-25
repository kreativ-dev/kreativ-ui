"use client";

import { useCallback, useId, useMemo, useRef, type ReactNode } from "react";
import { createComponent, createFromProps } from "@splenddev/kreativ-core";
import {
  useControllableState,
  useProviderDefaults,
} from "@splenddev/kreativ-core/hooks";
import { useOptionalFormField } from "../FormField/FormField.context";
import { SelectContext, type SelectContextValue } from "./Select.context";
import { collectItems } from "./Select.items";
import type { SelectRootProps } from "./Select.types";
import { cn } from "@/utils";
import { Menu } from "@/components/overlays/Menu";

export const SelectRoot = createComponent<SelectRootProps, HTMLDivElement>({
  displayName: "Select.Root",
  __kui: {
    role: "formControl",
    formControl: "compound",
    skeleton: "input-shaped",
    video: {
      id: "select",
      safe: true,
      acceptsChildren: true,
      interactionStates: ["focus"],
      controlled: ["value"],
      motionGated: true,
    },
  },
  render: (consumerProps, ref) => {
    const autoId = useId();
    const field = useOptionalFormField();
    const triggerId = field?.id ?? autoId;

    const { Root: providerDefaults } = useProviderDefaults("Select");

    const {
      value: valueProp,
      defaultValue,
      onValueChange,
      disabled = false,
      required,
      name,
      variant = "outline",
      size = "md",
      className,
      placeholder,
      "aria-describedby": ariaDescribedBy,
      clearable = false,
      error,
      success,
      tabIndex,
      rounded,
      open,
      defaultOpen,
      onOpenChange,
      children,
    } = createFromProps<SelectRootProps>({ providerDefaults, consumerProps });

    const [value, setValue] = useControllableState<string | undefined>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    const isDisabled = disabled || Boolean(field?.disabled);
    const isInvalid = error || field?.invalid || false;
    const isSuccess = success && !isInvalid ? true : false;
    const describedBy = field?.describedBy ?? ariaDescribedBy;
    const isRequired = field?.required ?? required;
    const fieldName = name ?? field?.name;

    // Labels come from the element tree, not from mounted items, so the
    // trigger can show the value while the panel is closed.
    const items = collectItems(children);
    const labelCache = useRef(new Map<string, ReactNode>()); // fallback for items the walk can't see

    const select = useCallback(
      (next: string, label: ReactNode) => {
        labelCache.current.set(next, label);
        setValue(next);
      },
      [setValue],
    );
    const handleClear = useCallback(() => setValue(undefined), [setValue]);

    const selectedLabel =
      value === undefined
        ? undefined
        : (items.get(value)?.label ?? labelCache.current.get(value));

    const selectedIndex = (() => {
      if (value === undefined) return null;
      const i = [...items.keys()].indexOf(value);
      return i === -1 ? null : i;
    })();

    const ctxValue = useMemo<SelectContextValue>(
      () => ({
        value,
        select,
        disabled: isDisabled,
        variant,
        size,
        rounded,
        triggerId,
        labelId: field?.labelId,
        describedBy,
        tabIndex,
        required: isRequired,
        isInvalid,
        isSuccess,
        selectedLabel,
        placeholder,
        clearable,
        onClear: handleClear,
      }),
      [
        value,
        select,
        isDisabled,
        variant,
        size,
        rounded,
        triggerId,
        field?.labelId,
        describedBy,
        tabIndex,
        isRequired,
        isInvalid,
        isSuccess,
        selectedLabel,
        placeholder,
        clearable,
        handleClear,
      ],
    );

    return (
      <SelectContext.Provider value={ctxValue}>
        <Menu.Root
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          placement="bottom-start"
          role="listbox"
          selectedIndex={selectedIndex}
          matchReferenceWidth
        >
          <div
            ref={ref}
            className={cn("relative inline-block w-full", className)}
          >
            {children}
            {fieldName && (
              <input
                type="hidden"
                name={fieldName}
                value={value ?? ""}
                disabled={isDisabled}
                required={isRequired}
              />
            )}
          </div>
        </Menu.Root>
      </SelectContext.Provider>
    );
  },
});
