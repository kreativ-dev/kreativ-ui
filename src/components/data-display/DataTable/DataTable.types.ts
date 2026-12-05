import type {
  StickyEdge,
  TableResponsive,
  TableRootOwnProps,
} from "@/components/layout";
import type { BaseColor, SizeProps } from "@splenddev/kreativ-core";
import type { ReactNode } from "react";

export type DataTableFilterType =
  | "text"
  | "select"
  | "multi-select"
  | "number"
  | "date";

export interface DataTableColumnFilterConfig {
  type: DataTableFilterType;
  operator?: string;
  options?: { label: string; value: string }[];
}

/** Maps to Table.Cell's `stack` prop when responsive="stack". */
export interface DataTableColumnStackConfig {
  area?: string;
}

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof T;

  filter?: DataTableColumnFilterConfig;
  filterFn?: (row: T, value: unknown) => boolean;

  /** Locked resolution (Sep 2026): forwarded to Table.HeaderCell/Table.Cell — sticky is per-column, not root-level. */
  sticky?: StickyEdge;

  /** Locked resolution (Sep 2026): forwarded to Table.HeaderCell's stackLabel override. */
  stackLabel?: string;
  /** Locked resolution (Sep 2026): forwarded to Table.Cell's stack prop. */
  stack?: DataTableColumnStackConfig;

  /** Custom cell renderer — falls back to `row[accessorKey]` when omitted. */
  cell?: (row: T) => ReactNode;

  sortable?: boolean;
  /** Custom comparator; falls back to a default compare on accessorKey's value when omitted. */
  sortFn?: (a: T, b: T) => number;
}

export type DataTableFilters = Record<string, unknown>;

export type DataTableSortDirection = "asc" | "desc";

export interface DataTableSortState {
  columnId: string;
  direction: DataTableSortDirection;
}

export type DataTableColorProps =
  | { variant?: "plain"; color?: never }
  | { variant: "stripe" | "border"; color?: BaseColor };

export type DataTableRootOwnProps<T> = DataTableColorProps & {
  children?: ReactNode;
  data: T[];
  columns: DataTableColumn<T>[];

  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;

  filters?: DataTableFilters;
  defaultFilters?: DataTableFilters;
  onFiltersChange?: (filters: DataTableFilters) => void;
  manualFiltering?: boolean;

  sort?: DataTableSortState | null;
  defaultSort?: DataTableSortState | null;
  onSortChange?: (sort: DataTableSortState | null) => void;
  manualSorting?: boolean;

  /** Opt-in built-in checkbox-column selection. */
  selectable?: boolean;
  selected?: Set<string>;
  defaultSelected?: Set<string>;
  onSelectedChange?: (selected: Set<string>) => void;
  /** Resolves a stable row id for selection tracking — required when selectable is true. */
  getRowId?: (row: T) => string;

  /** Forwarded to the composed Table.Root — same discriminated union, same responsive modes. */
  responsive?: TableResponsive;
  showColumnBorder?: boolean;
  /** Forwarded to the composed Table.Body when responsive="stack". */
  stackAreas?: string;

  className?: string;
};

export interface DataTableToolbarOwnProps {
  children?: ReactNode;
  className?: string;
}

export interface DataTableSearchOwnProps {
  placeholder?: string;
  className?: string;
}

export interface DataTableFilterOwnProps extends SizeProps {
  column: string;
  className?: string;
}

export type DataTableTableOwnProps = Pick<
  TableRootOwnProps,
  "className" | "style" | "maxHeight" | "overscrollBehavior"
> & {
  /** Pins the header row while the body scrolls. Needs `maxHeight` (or a height-limited parent) to have any visible effect. */
  stickyHeader?: boolean;
};
