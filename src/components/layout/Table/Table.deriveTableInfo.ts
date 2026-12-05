import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

import type { ColumnLabelInfo } from "./Table.context";
import type {
  TableBodyOwnProps,
  TableCellOwnProps,
  TableHeaderCellOwnProps,
  TableHeaderOwnProps,
  TableRowOwnProps,
} from "./Table.types";
import {
  TABLE_BODY_TYPE,
  TABLE_CELL_TYPE,
  TABLE_HEADER_CELL_TYPE,
  TABLE_HEADER_TYPE,
  TABLE_ROW_TYPE,
  hasTableType,
} from "./Table.markers";

export interface DerivedTableInfo {
  columnLabels: Map<number, ColumnLabelInfo>;
  hasStickyHeader: boolean;
  hasStickyColumn: boolean;
}

/**
 * Walks Root's ENTIRE children tree once, synchronously, during Root's own
 * render — before Root renders any of its subtree — to derive:
 *   1. the column-label map (Header > Row > HeaderCell), keyed by column index
 *   2. whether Header requested `sticky`
 *   3. whether ANY HeaderCell/Cell anywhere in the tree requested a sticky
 *      column edge
 *
 * This is the real bug #2 fix (supersedes two earlier attempts):
 *   - Attempt 1: HeaderCell registered its label via a MOUNT EFFECT. Broken
 *     because Header returns null in stack mode, so HeaderCell never
 *     mounts, so the effect never fires.
 *   - Attempt 2: Header derived the label map itself and wrote it to a
 *     shared registry via useLayoutEffect. Still broken — the effect
 *     commits AFTER the initial render pass, but Table.Cell reads the
 *     registry DURING that same pass, so labels were still empty on
 *     first render.
 * Deriving everything from ROOT's children up front removes both
 * failure modes at once: the values exist before ANY child (Header, Row,
 * Cell) renders at all, so there is no effect, no registry, no ordering
 * dependency to get wrong. Sticky-column detection folds into the same
 * walk for the same reason — it was previously done via a
 * mount/render-time "report" callback into a registry, which is the same
 * shape of bug waiting to happen, even though in practice sticky-column
 * detection only fed ScrollArea's `direction` prop (a one-render lag
 * there wouldn't have caused a visible bug the way the label race did).
 * Folding it into this walk removes that whole class of risk rather than
 * relying on it happening to be harmless.
 */
export function deriveTableInfo(rootChildren: ReactNode): DerivedTableInfo {
  const columnLabels = new Map<number, ColumnLabelInfo>();
  let hasStickyHeader = false;
  let hasStickyColumn = false;

  const rootChildArray = Children.toArray(rootChildren);

  const headerElement = rootChildArray.find(
    (child): child is ReactElement<TableHeaderOwnProps> =>
      isValidElement(child) && hasTableType(child.type, TABLE_HEADER_TYPE),
  );

  if (headerElement) {
    hasStickyHeader = Boolean(headerElement.props.sticky);

    const rowElement = Children.toArray(headerElement.props.children).find(
      (child): child is ReactElement<TableRowOwnProps> =>
        isValidElement(child) && hasTableType(child.type, TABLE_ROW_TYPE),
    );

    if (rowElement) {
      const headerCells = Children.toArray(rowElement.props.children).filter(
        (child): child is ReactElement<TableHeaderCellOwnProps> =>
          isValidElement(child) && hasTableType(child.type, TABLE_HEADER_CELL_TYPE),
      );

      headerCells.forEach((cell, columnIndex) => {
        const { stackLabel, children: cellChildren, sticky } = cell.props;
        if (sticky) hasStickyColumn = true;

        columnLabels.set(columnIndex, {
          stackLabel,
          childrenAsString: typeof cellChildren === "string" ? cellChildren : undefined,
          sticky,
        });
      });
    }
  }

  // Body cells can also set `sticky` independent of any HeaderCell (a
  // consumer could sticky a body column without stickying its header) —
  // walk Body > Row > Cell too, purely to complete hasStickyColumn
  // detection (labels themselves always come from HeaderCell, never Cell).
  if (!hasStickyColumn) {
    const bodyElement = rootChildArray.find(
      (child): child is ReactElement<TableBodyOwnProps> =>
        isValidElement(child) && hasTableType(child.type, TABLE_BODY_TYPE),
    );

    if (bodyElement) {
      const rows = Children.toArray(bodyElement.props.children).filter(
        (child): child is ReactElement<TableRowOwnProps> =>
          isValidElement(child) && hasTableType(child.type, TABLE_ROW_TYPE),
      );

      outer: for (const row of rows) {
        const cells = Children.toArray(row.props.children).filter(
          (child): child is ReactElement<TableCellOwnProps> =>
            isValidElement(child) && hasTableType(child.type, TABLE_CELL_TYPE),
        );

        for (const cell of cells) {
          if (cell.props.sticky) {
            hasStickyColumn = true;
            break outer;
          }
        }
      }
    }
  }

  return { columnLabels, hasStickyHeader, hasStickyColumn };
}
