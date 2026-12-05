import type {
  DataTableColumn,
  DataTableFilters,
  DataTableSortState,
} from "./DataTable.types";

function defaultFilterFn<T>(
  row: T,
  column: DataTableColumn<T>,
  filterValue: unknown,
): boolean {
  if (filterValue === undefined || filterValue === null || filterValue === "")
    return true;
  if (!column.accessorKey) return true;

  const cellValue = row[column.accessorKey];

  switch (column.filter?.type) {
    case "multi-select": {
      const selected = filterValue as string[];
      return selected.length === 0 || selected.includes(String(cellValue));
    }
    case "select":
      return String(cellValue) === String(filterValue);
    case "number":
      return Number(cellValue) === Number(filterValue);
    case "date":
      return String(cellValue) === String(filterValue);
    case "text":
    default:
      return String(cellValue ?? "")
        .toLowerCase()
        .includes(String(filterValue).toLowerCase());
  }
}

function defaultSearchMatch<T>(
  row: T,
  columns: DataTableColumn<T>[],
  search: string,
): boolean {
  if (!search) return true;
  const needle = search.toLowerCase();

  return columns.some((column) => {
    if (!column.accessorKey) return false;
    const value = row[column.accessorKey];
    return String(value ?? "")
      .toLowerCase()
      .includes(needle);
  });
}

function defaultCompare<T>(a: T, b: T, column: DataTableColumn<T>): number {
  if (!column.accessorKey) return 0;

  const aValue = a[column.accessorKey];
  const bValue = b[column.accessorKey];

  if (typeof aValue === "number" && typeof bValue === "number") {
    return aValue - bValue;
  }

  return String(aValue ?? "").localeCompare(String(bValue ?? ""));
}

export interface ApplyRowPipelineOptions<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  search: string;
  filters: DataTableFilters;
  sort: DataTableSortState | null;
  manualFiltering: boolean;
  manualSorting: boolean;
}

/**
 * Pure — no state, no context. manualFiltering/manualSorting each
 * independently skip their own stage (the consumer is expected to have
 * already filtered/sorted `data` server-side); search always applies
 * client-side regardless of manualFiltering, since the locked spec keeps
 * `search`/`onSearchChange` as separate state from per-column `filters`
 * and doesn't extend manualFiltering to cover it.
 */
export function applyRowPipeline<T>({
  data,
  columns,
  search,
  filters,
  sort,
  manualFiltering,
  manualSorting,
}: ApplyRowPipelineOptions<T>): T[] {
  let rows = data;

  rows = rows.filter((row) => defaultSearchMatch(row, columns, search));

  if (!manualFiltering) {
    rows = rows.filter((row) =>
      columns.every((column) => {
        if (!(column.id in filters)) return true;
        const filterValue = filters[column.id];

        if (column.filterFn) {
          return column.filterFn(row, filterValue);
        }

        return defaultFilterFn(row, column, filterValue);
      }),
    );
  }

  if (!manualSorting && sort) {
    const column = columns.find((col) => col.id === sort.columnId);

    if (column) {
      const compare =
        column.sortFn ?? ((a: T, b: T) => defaultCompare(a, b, column));
      rows = [...rows].sort((a, b) =>
        sort.direction === "asc" ? compare(a, b) : -compare(a, b),
      );
    }
  }

  return rows;
}
