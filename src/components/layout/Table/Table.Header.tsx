"use client";

import { useTableRootContext } from "./Table.context";
import type { TableHeaderOwnProps } from "./Table.types";
import { TABLE_HEADER_TYPE, markTableType } from "./Table.markers";
import { cn } from "@/theme";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { createComponent, useTheme } from "@splenddev/kreativ-core";

/**
 * Label derivation and sticky-header detection are NOT owned here anymore
 * — see Table.deriveHeaderInfo.ts for why: Table.Root derives both,
 * synchronously, from its own children during its own render, before any
 * child (including this component) renders at all. Header just reads the
 * already-resolved `sticky` flag back from context for its own styling
 * and stays a pure presentational component.
 */
export const TableHeaderImpl = createComponent<TableHeaderOwnProps, HTMLTableSectionElement>({
  displayName: "Table.Header",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const { children, sticky = false, className, style, ...rest } = props;
    const { responsive } = useTableRootContext("Header");
    const { theme } = useTheme();

    if (responsive === "stack") {
      return null;
    }

    const recipeClassName = resolveRecipe(theme.recipes.TableHeader, { sticky: sticky ? "true" : "false" });

    return (
      <thead {...rest} ref={forwardedRef} className={cn(recipeClassName, className)} style={style}>
        {children}
      </thead>
    );
  },
});

export const TableHeader = markTableType(TableHeaderImpl, TABLE_HEADER_TYPE);
