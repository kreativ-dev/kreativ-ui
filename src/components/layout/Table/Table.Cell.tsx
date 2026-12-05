"use client";

import { useTableColumnLabels, useTableRootContext } from "./Table.context";
import { useTableStackContext } from "./Table.context";
import type { TableCellOwnProps } from "./Table.types";
import { TABLE_CELL_TYPE, markTableType } from "./Table.markers";
import { cn } from "@/theme";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { createComponent, useTheme } from "@splenddev/kreativ-core";

/**
 * Locked 4-tier label-resolution priority for a Table.Cell in stack mode:
 *   1. Cell's own `label` prop, if set
 *   2. matching HeaderCell's `stackLabel`, if set
 *   3. matching HeaderCell's children, if a plain string
 *   4. unlabeled (graceful degrade)
 */
function resolveStackLabel(
  ownLabel: string | undefined,
  columnIndex: number | undefined,
  columnLabels: ReturnType<typeof useTableColumnLabels>,
): string | undefined {
  if (ownLabel) return ownLabel;

  if (columnIndex === undefined) return undefined;

  const info = columnLabels.get(columnIndex);
  if (!info) return undefined;

  if (info.stackLabel) return info.stackLabel;
  if (info.childrenAsString) return info.childrenAsString;

  return undefined;
}

const TableCellImpl = createComponent<TableCellOwnProps, HTMLElement>({
  displayName: "Table.Cell",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const {
      children,
      sticky,
      stack,
      label,
      className,
      style,
      colSpan,
      columnIndex,
      ...rest
    } = props;

    const { responsive, hasStickyHeader } = useTableRootContext("Cell");
    const columnLabels = useTableColumnLabels();
    const { stackAreas } = useTableStackContext();
    const { theme } = useTheme();

    if (responsive === "stack") {
      const resolvedLabel = resolveStackLabel(label, columnIndex, columnLabels);

      const area = stack?.area;
      const areaIsValid = Boolean(area && stackAreas?.includes(area));

      if (areaIsValid) {
        return (
          <div
            {...rest}
            ref={forwardedRef as React.Ref<HTMLDivElement>}
            role="cell"
            className={cn(
              "kui-table-stack-cell flex flex-col gap-0.5",
              className,
            )}
            style={{ gridArea: area, ...style }}
          >
            {resolvedLabel && (
              <span className="kui-table-stack-cell-label text-xs opacity-60">
                {resolvedLabel}
              </span>
            )}
            <span className="kui-table-stack-cell-value">{children}</span>
          </div>
        );
      }

      return (
        <div
          {...rest}
          ref={forwardedRef as React.Ref<HTMLDivElement>}
          role="cell"
          className={cn(
            "kui-table-stack-cell-flat flex items-baseline justify-between gap-2",
            className,
          )}
          style={style}
        >
          {resolvedLabel && (
            <span className="kui-table-stack-cell-label text-xs opacity-60">
              {resolvedLabel}
            </span>
          )}
          <span className="kui-table-stack-cell-value">{children}</span>
        </div>
      );
    }

    const isCorner = Boolean(sticky) && hasStickyHeader;
    const stickyClassName = sticky
      ? resolveRecipe(theme.recipes.TableStickyCell, {
          sticky,
          corner: isCorner ? "true" : "false",
        })
      : "";

    return (
      <td
        {...rest}
        ref={forwardedRef as React.Ref<HTMLTableCellElement>}
        colSpan={colSpan}
        className={cn("kui-table-cell px-3 py-2", stickyClassName, className)}
        style={style}
        data-sticky={sticky}
        data-corner={isCorner || undefined}
      >
        {children}
      </td>
    );
  },
});

export const TableCell = markTableType(TableCellImpl, TABLE_CELL_TYPE);
