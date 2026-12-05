"use client";

import { createComponent } from "@splenddev/kreativ-core";
import { cn } from "@/utils/cn";
import { Menu } from "@/components/overlays/Menu";
import type { SelectContentProps } from "./Select.types";

export const SelectContent = createComponent<
  SelectContentProps,
  HTMLDivElement
>({
  __kui: { role: "overlay", groupSlot: "Select" },
  displayName: "Select.Content",
  render: ({ className, ...props }, ref) => (
    <Menu.Content
      ref={ref}
      className={cn("min-w-(--kui-select-trigger-width)", className)}
      {...props}
    />
  ),
});
