"use client";

import { createComponent } from "@splenddev/kreativ-core";
import { Input } from "@/components";
import { useDataTableContext } from "./DataTable.context";
import type { DataTableSearchOwnProps } from "./DataTable.types";

export const DataTableSearch = createComponent<
  DataTableSearchOwnProps,
  HTMLInputElement
>({
  displayName: "DataTable.Search",
  __kui: {
    role: "formControl",
    formControl: "single",
    skeleton: "input-shaped",
  },
  render: (props, forwardedRef) => {
    const { placeholder = "Search...", className, ...rest } = props;
    const { search, setSearch } = useDataTableContext("Search");

    return (
      <Input
        {...rest}
        ref={forwardedRef}
        kind="search"
        size="sm"
        className={className}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
      />
    );
  },
});
