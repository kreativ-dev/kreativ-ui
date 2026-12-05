"use client";

import { useTableRootContext } from "./Table.context";
import type { TableHeaderCellOwnProps } from "./Table.types";
import { TABLE_HEADER_CELL_TYPE, markTableType } from "./Table.markers";
import { createComponent, useTheme } from "@splenddev/kreativ-core";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { cn } from "@/theme";

const TableHeaderCellImpl = createComponent<
  TableHeaderCellOwnProps,
  HTMLTableCellElement
>({
  displayName: "Table.HeaderCell",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const {
      children,
      sticky,
      stackLabel,
      className,
      style,
      colSpan,
      scope,
      onClick,
      ...rest
    } = props;
    const { hasStickyHeader } = useTableRootContext("HeaderCell");
    const { theme } = useTheme();

    const isCorner = Boolean(sticky) && hasStickyHeader;

    const stickyClassName = sticky
      ? resolveRecipe(theme.recipes.TableStickyCell, {
          sticky,
          corner: isCorner ? "true" : "false",
        })
      : "";

    return (
      <th
        {...rest}
        ref={forwardedRef}
        colSpan={colSpan}
        scope={scope ?? "col"}
        className={cn(
          "kui-table-header-cell px-3 py-2 text-left font-medium",
          stickyClassName,
          className,
        )}
        onClick={onClick}
        style={style}
        data-sticky={sticky}
        data-corner={isCorner || undefined}
      >
        {children}
      </th>
    );
  },
});

export const TableHeaderCell = markTableType(
  TableHeaderCellImpl,
  TABLE_HEADER_CELL_TYPE,
);
