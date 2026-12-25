"use client";

import { createComponent, useTheme } from "@splenddev/kreativ-core";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { cn } from "@/utils/cn";
import { useSelectContext, SelectGroupContext } from "./Select.context";
import { markSelectItem } from "./Select.items";
import type { SelectItemProps } from "./Select.types";
import { useItemProps } from "@/components/overlays/Menu/Menu";
import { useContext } from "react";

const SelectItemBase = createComponent<SelectItemProps, HTMLButtonElement>({
  __kui: { role: "action", groupSlot: "Select" },
  displayName: "Select.Item",

  render: (
    { value, disabled, textValue, selectedLabel, children, className, ...rest },
    ref,
  ) => {
    const ctx = useSelectContext("Select.Item");
    const group = useContext(SelectGroupContext);
    const { theme } = useTheme();

    const isDisabled = disabled || group?.disabled || ctx.disabled;
    const selected = ctx.value === value;

    const { domProps } = useItemProps(
      "Select.Item",
      { ...rest, disabled: isDisabled, textValue, children },
      ref,
      {
        role: "option",
        close: true,
        onActivate: () => ctx.select(value, selectedLabel ?? children),
      },
    );

    return (
      <button
        {...domProps}
        aria-selected={selected}
        data-state={selected ? "checked" : "unchecked"}
        className={resolveRecipe(
          theme.recipes.MenuItem,
          { kind: "radio" },
          cn(
            "data-[state=checked]:bg-kui-brand/10 data-[state=checked]:text-kui-brand",
            className,
          ),
        )}
      >
        {children}
      </button>
    );
  },
});

export const SelectItem = markSelectItem(SelectItemBase);
