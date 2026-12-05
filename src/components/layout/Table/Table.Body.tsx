"use client";

import { useMemo } from "react";

import { useTableRootContext } from "./Table.context";
import { TableStackContext } from "./Table.context";
import type { TableBodyOwnProps } from "./Table.types";
import { TABLE_BODY_TYPE, markTableType } from "./Table.markers";
import { createComponent } from "@splenddev/kreativ-core";
import { cn } from "@/utils/cn";

const TableBodyImpl = createComponent<TableBodyOwnProps, HTMLElement>({
  displayName: "Table.Body",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const { children, stackAreas, className, style, ...rest } = props;
    const { responsive } = useTableRootContext("Body");

    const stackContextValue = useMemo(() => ({ stackAreas }), [stackAreas]);

    if (responsive === "stack") {
      return (
        <TableStackContext.Provider value={stackContextValue}>
          <div
            {...rest}
            ref={forwardedRef as React.Ref<HTMLDivElement>}
            className={cn("kui-table-body-stack flex flex-col gap-(--kui-spacing-3,12px)", className)}
            style={style}
          >
            {children}
          </div>
        </TableStackContext.Provider>
      );
    }

    return (
      <TableStackContext.Provider value={stackContextValue}>
        <tbody {...rest} ref={forwardedRef as React.Ref<HTMLTableSectionElement>} className={className} style={style}>
          {children}
        </tbody>
      </TableStackContext.Provider>
    );
  },
});

export const TableBody = markTableType(TableBodyImpl, TABLE_BODY_TYPE);
