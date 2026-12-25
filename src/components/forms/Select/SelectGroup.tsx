"use client";

import { useId, useState } from "react";
import { cn } from "@/utils/cn";
import { SelectGroupContext } from "./Select.context";
import { markSelectGroup } from "./Select.items";
import type { SelectGroupProps } from "./Select.types";

function SelectGroupBase({
  children,
  className,
  disabled = false,
}: SelectGroupProps) {
  const fallbackId = useId();
  const [labelId, setLabelId] = useState<string | undefined>();

  return (
    <SelectGroupContext.Provider
      value={{
        labelId: labelId ?? fallbackId,
        setHasLabel: setLabelId,
        disabled,
      }}
    >
      <div
        role="group"
        aria-labelledby={labelId}
        aria-disabled={disabled || undefined}
        className={cn("py-1", className)}
      >
        {children}
      </div>
    </SelectGroupContext.Provider>
  );
}

export const SelectGroup = markSelectGroup(SelectGroupBase);
