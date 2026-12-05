"use client";

import { Children, cloneElement, isValidElement, useMemo } from "react";
import type { ReactElement, ReactNode } from "react";

import { useTableRootContext, useTableStackContext } from "./Table.context";
import type { TableCellOwnProps, TableRowOwnProps } from "./Table.types";
import {
  TABLE_CELL_TYPE,
  TABLE_ROW_TYPE,
  hasTableType,
  markTableType,
} from "./Table.markers";
import { createComponent, useTheme } from "@splenddev/kreativ-core";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { cn } from "@/theme";

/** Assigns a positional columnIndex to each direct Table.Cell child. */
function withColumnIndices(children: ReactNode): ReactNode {
  let index = 0;

  return Children.map(children, (child) => {
    if (isValidElement(child) && hasTableType(child.type, TABLE_CELL_TYPE)) {
      const cellElement = child as ReactElement<TableCellOwnProps>;
      const withIndex = cloneElement(cellElement, { columnIndex: index });
      index += 1;
      return withIndex;
    }
    return child;
  });
}

const TableRowImpl = createComponent<TableRowOwnProps, HTMLElement>({
  displayName: "Table.Row",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const { children, stackAreas, className, style, ...rest } = props;
    const { responsive } = useTableRootContext("Row");
    const { theme } = useTheme();
    const bodyStackContext = useTableStackContext();

    const indexedChildren = useMemo(
      () => withColumnIndices(children),
      [children],
    );

    const effectiveStackAreas = stackAreas ?? bodyStackContext.stackAreas;

    if (responsive === "stack") {
      const gridStyle = effectiveStackAreas
        ? ({ gridTemplateAreas: effectiveStackAreas } as React.CSSProperties)
        : undefined;

      const recipeClassName = effectiveStackAreas
        ? resolveRecipe(theme.recipes.TableStackGrid, {})
        : "flex flex-col gap-[var(--kui-spacing-1,4px)]";

      return (
        <div
          {...rest}
          ref={forwardedRef as React.Ref<HTMLDivElement>}
          role="row"
          className={cn(
            resolveRecipe(theme.recipes.TableStackCard, {}),
            recipeClassName,
            className,
          )}
          style={{ ...gridStyle, ...style }}
        >
          {indexedChildren}
        </div>
      );
    }

    return (
      <tr
        {...rest}
        ref={forwardedRef as React.Ref<HTMLTableRowElement>}
        className={className}
        style={style}
      >
        {indexedChildren}
      </tr>
    );
  },
});

export const TableRow = markTableType(TableRowImpl, TABLE_ROW_TYPE);
