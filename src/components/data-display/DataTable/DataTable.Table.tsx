"use client";

import { createComponent } from "@splenddev/kreativ-core";
import { useDataTableContext } from "./DataTable.context";
import type {
  DataTableColumn,
  DataTableTableOwnProps,
} from "./DataTable.types";
import { Table } from "@/components/layout";
import { Checkbox } from "@/components/forms";
import { SortIndicator } from "./DataTable.icons";

const SELECT_COLUMN_ID = "__select__";

export const DataTableTable = createComponent<
  DataTableTableOwnProps,
  HTMLDivElement
>({
  displayName: "DataTable.Table",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const { stickyHeader = false, ...tableRootProps } = props;

    const {
      columns,
      visibleRows,
      getRowId,
      selectable,
      selected,
      setSelected,
      responsive,
      showColumnBorder,
      stackAreas,
      variant,
      color,
      sort,
      setSort,
    } = useDataTableContext("Table");

    const toggleRow = (rowId: string) => {
      const next = new Set(selected);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      setSelected(next);
    };

    const allSelected =
      visibleRows.length > 0 &&
      visibleRows.every((row) => selected.has(getRowId(row)));

    const toggleAll = () => {
      if (allSelected) {
        setSelected(new Set());
      } else {
        setSelected(new Set(visibleRows.map(getRowId)));
      }
    };

    const toggleSort = (columnId: string) => {
      if (sort?.columnId !== columnId) {
        setSort({ columnId, direction: "asc" });
      } else if (sort.direction === "asc") {
        setSort({ columnId, direction: "desc" });
      } else {
        setSort(null);
      }
    };

    const someSelected =
      !allSelected && visibleRows.some((row) => selected.has(getRowId(row)));

    const selectColumn: DataTableColumn<unknown> = {
      id: SELECT_COLUMN_ID,
      header: (
        <Checkbox
          size="2xs"
          checked={allSelected}
          onCheckedChange={toggleAll}
          indeterminate={someSelected}
          aria-label="Select all rows"
        />
      ),
    };

    const effectiveColumns: DataTableColumn<unknown>[] = selectable
      ? [selectColumn, ...columns]
      : columns;

    const rootProps =
      variant === "plain" ? { variant: "plain" as const } : { variant, color };

    return (
      <Table.Root
        {...tableRootProps}
        ref={forwardedRef}
        {...rootProps}
        responsive={responsive}
        showColumnBorder={showColumnBorder}
      >
        <Table.Header sticky={stickyHeader}>
          <Table.Row>
            {effectiveColumns.map((column) =>
              column.id === SELECT_COLUMN_ID ? (
                <Table.HeaderCell key={column.id}>
                  {column.header}
                </Table.HeaderCell>
              ) : (
                <Table.HeaderCell
                  key={column.id}
                  sticky={column.sticky}
                  stackLabel={column.stackLabel}
                  onClick={
                    column.sortable ? () => toggleSort(column.id) : undefined
                  }
                  aria-sort={
                    sort?.columnId === column.id
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  style={column.sortable ? { cursor: "pointer" } : undefined}
                >
                  <span className="flex items-center gap-2">
                    {column.header}
                    {column.sortable && (
                      <SortIndicator
                        direction={
                          sort?.columnId === column.id ? sort.direction : null
                        }
                      />
                    )}
                  </span>
                </Table.HeaderCell>
              ),
            )}
          </Table.Row>
        </Table.Header>

        <Table.Body stackAreas={stackAreas}>
          {visibleRows.map((row) => {
            const rowId = getRowId(row);

            return (
              <Table.Row key={rowId}>
                {effectiveColumns.map((column) => {
                  if (column.id === SELECT_COLUMN_ID) {
                    return (
                      <Table.Cell key={column.id}>
                        <Checkbox
                          size="2xs"
                          checked={selected.has(rowId)}
                          onCheckedChange={() => toggleRow(rowId)}
                          aria-label={`Select row ${rowId}`}
                        />
                      </Table.Cell>
                    );
                  }

                  const value = column.cell
                    ? column.cell(row)
                    : column.accessorKey !== undefined
                      ? String(
                          (row as Record<string, unknown>)[
                            column.accessorKey as string
                          ] ?? "",
                        )
                      : null;

                  return (
                    <Table.Cell
                      key={column.id}
                      sticky={column.sticky}
                      stack={column.stack}
                    >
                      {value}
                    </Table.Cell>
                  );
                })}
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    );
  },
});
