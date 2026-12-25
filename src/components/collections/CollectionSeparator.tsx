"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface CollectionSeparatorProps extends HTMLAttributes<HTMLDivElement> {}

export function CollectionSeparator({
  className,
  ...props
}: CollectionSeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cn("my-1 h-px bg-kui-border-subtle", className)}
      {...props}
    />
  );
}
