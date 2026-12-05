"use client";

import { forwardRef, useMemo } from "react";
import type { Ref, ReactElement } from "react";

import { applyRowPipeline } from "./DataTable.rowPipeline";
import {
  DataTableContext,
  type DataTableContextValue,
} from "./DataTable.context";
import type {
  DataTableFilters,
  DataTableRootOwnProps,
  DataTableSortState,
} from "./DataTable.types";
import { cn } from "@/theme";
import { useControllableState } from "@/hooks";

export function TableRootImpl<T>(
  props: DataTableRootOwnProps<T>,
  forwardedRef: Ref<HTMLDivElement>,
) {
  const {
    children,
    data,
    columns,
    variant = "plain",
    color,
    responsive = "scroll",
    showColumnBorder = false,
    stackAreas,

    search: searchProp,
    defaultSearch = "",
    onSearchChange,

    filters: filtersProp,
    defaultFilters = {},
    onFiltersChange,
    manualFiltering = false,

    sort: sortProp,
    defaultSort = null,
    onSortChange,
    manualSorting = false,

    selectable = false,
    selected: selectedProp,
    defaultSelected,
    onSelectedChange,
    getRowId = (row: T) =>
      String((row as { id?: unknown }).id ?? JSON.stringify(row)),

    className,
    ...rest
  } = props;

  const [search, setSearch] = useControllableState<string>({
    value: searchProp,
    defaultValue: defaultSearch,
    onChange: onSearchChange,
  });

  const [filters, setFilters] = useControllableState<DataTableFilters>({
    value: filtersProp,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });

  const [sort, setSort] = useControllableState<DataTableSortState | null>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });

  const [selected, setSelected] = useControllableState<Set<string>>({
    value: selectedProp,
    defaultValue: defaultSelected ?? new Set<string>(),
    onChange: onSelectedChange,
  });

  const visibleRows = useMemo(
    () =>
      applyRowPipeline({
        data,
        columns,
        search,
        filters,
        sort,
        manualFiltering,
        manualSorting,
      }),
    [data, columns, search, filters, sort, manualFiltering, manualSorting],
  );

  const contextValue = useMemo<DataTableContextValue<T>>(
    () => ({
      data,
      columns,
      search,
      setSearch,
      filters,
      setFilters,
      manualFiltering,
      sort,
      setSort,
      manualSorting,
      selectable,
      selected,
      setSelected,
      getRowId,
      responsive,
      showColumnBorder,
      stackAreas,
      variant,
      color,
      visibleRows,
    }),
    [
      data,
      columns,
      search,
      setSearch,
      filters,
      setFilters,
      manualFiltering,
      sort,
      setSort,
      manualSorting,
      selectable,
      selected,
      setSelected,
      getRowId,
      responsive,
      showColumnBorder,
      stackAreas,
      variant,
      color,
      visibleRows,
    ],
  );

  return (
    <DataTableContext.Provider
      value={contextValue as DataTableContextValue<unknown>}
    >
      <div
        {...rest}
        ref={forwardedRef}
        className={cn("kui-data-table", className)}
      >
        {children}
      </div>
    </DataTableContext.Provider>
  );
}

// createComponent's generic signature is `<P extends object, E>` with a
// single concrete P — it doesn't preserve DataTable.Root's own generic <T>
// through the wrapped result the way a hand-written forwardRef with its
// own generic signature can. Wrapping via createComponent here would
// collapse <T> to `unknown` for every consumer, breaking column/row
// typing entirely. DataTable.Root is exported as a plain generic
// forwardRef component instead — it still gets __kui metadata via a
// direct property assignment matching createComponent's own mechanism,
// so hasKuiMeta()/FormField-style checks still work identically; only the
// generic-preserving wrapper itself is hand-rolled here for this one
// component, not because createComponent is being avoided, but because
// its type signature couldn't do this and stay simple for every other
// (non-generic) component in the library.
export const DataTableRoot = Object.assign(
  forwardRef(TableRootImpl) as <T>(
    props: DataTableRootOwnProps<T> & { ref?: Ref<HTMLDivElement> },
  ) => ReactElement,
  {
    __kui: {
      role: "layout" as const,
      skeleton: "preserve" as const,
    },
    displayName: "DataTable.Root",
  },
);
