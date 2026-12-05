import { createContext, useContext } from "react";
import type {
  DataTableColumn,
  DataTableFilters,
  DataTableSortState,
} from "./DataTable.types";
import type { BaseColor, TableResponsive, TableVariant } from "../../layout/Table/Table.types";

export interface DataTableContextValue<T = unknown> {
  data: T[];
  columns: DataTableColumn<T>[];

  search: string;
  setSearch: (value: string) => void;

  filters: DataTableFilters;
  setFilters: (filters: DataTableFilters) => void;
  manualFiltering: boolean;

  sort: DataTableSortState | null;
  setSort: (sort: DataTableSortState | null) => void;
  manualSorting: boolean;

  selectable: boolean;
  selected: Set<string>;
  setSelected: (selected: Set<string>) => void;
  getRowId: (row: T) => string;

  responsive: TableResponsive;
  showColumnBorder: boolean;
  stackAreas?: string;
  variant: TableVariant;
  color?: BaseColor;

  /** Rows after search/filter/sort have been applied — what Table.Table actually renders. */
  visibleRows: T[];
}

export const DataTableContext = createContext<DataTableContextValue<unknown> | null>(
  null,
);

export function useDataTableContext<T = unknown>(componentName: string): DataTableContextValue<T> {
  const ctx = useContext(DataTableContext);
  if (!ctx) {
    throw new Error(`<DataTable.${componentName} /> must be rendered inside <DataTable.Root>.`);
  }
  return ctx as DataTableContextValue<T>;
}
