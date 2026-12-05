"use client";

import { cn } from "@/theme";
import { createComponent } from "@splenddev/kreativ-core";
import type { DataTableToolbarOwnProps } from "./DataTable.types";

export const DataTableToolbar = createComponent<DataTableToolbarOwnProps, HTMLDivElement>({
  displayName: "DataTable.Toolbar",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const { children, className, ...rest } = props;

    return (
      <div
        {...rest}
        ref={forwardedRef}
        className={cn("kui-data-table-toolbar flex items-center gap-2", className)}
      >
        {children}
      </div>
    );
  },
});
