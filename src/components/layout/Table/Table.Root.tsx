"use client";

import { useMemo, type ReactNode } from "react";

import {
  TableColumnLabelsContext,
  TableRootContext,
  type TableRootContextValue,
} from "./Table.context";
import { deriveTableInfo } from "./Table.deriveTableInfo";
import type { TableRootOwnProps } from "./Table.types";
import { createComponent, useTheme } from "@splenddev/kreativ-core";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { cn } from "@/theme";
import { ScrollArea } from "@/components/layout";

export const TableRoot = createComponent<TableRootOwnProps, HTMLElement>({
  displayName: "Table.Root",
  __kui: {
    role: "layout",
    skeleton: "preserve",
  },
  render: (props, forwardedRef) => {
    const {
      children,
      variant = "plain",
      color,
      responsive = "scroll",
      showColumnBorder = false,
      className,
      style,
      maxHeight,
      overscrollBehavior = undefined,
      ...rest
    } = props;

    const { columnLabels, hasStickyHeader, hasStickyColumn } = useMemo(
      () => deriveTableInfo(children),
      [children],
    );
    const { theme } = useTheme();

    const contextValue = useMemo<TableRootContextValue>(
      () => ({
        variant,
        color,
        responsive,
        showColumnBorder,
        hasStickyHeader,
        hasStickyColumn,
      }),
      [
        variant,
        color,
        responsive,
        showColumnBorder,
        hasStickyHeader,
        hasStickyColumn,
      ],
    );

    const recipeClassName = resolveRecipe(theme.recipes.TableRoot, {
      variant,
      showColumnBorder: showColumnBorder ? "true" : "false",
    });
    const colorClassName = color
      ? resolveRecipe(theme.recipes.TableColor, { color })
      : "";

    let content: ReactNode;

    if (responsive === "stack") {
      content = (
        <div
          {...rest}
          ref={forwardedRef as React.Ref<HTMLDivElement>}
          role="table"
          className={cn(
            "kui-table kui-table-stack flex flex-col gap-(--kui-spacing-3,12px)",
            colorClassName,
            className,
          )}
          style={style}
        >
          {children}
        </div>
      );
    } else {
      const tableElement = (
        <table
          {...rest}
          ref={forwardedRef as React.Ref<HTMLTableElement>}
          className={cn(recipeClassName, colorClassName, className)}
          style={style}
        >
          {children}
        </table>
      );

      const scrollsVertically = maxHeight !== undefined;

      content =
        responsive === "scroll" ? (
          <ScrollArea
            direction={
              scrollsVertically || hasStickyHeader || hasStickyColumn
                ? "both"
                : "horizontal"
            }
            maxHeight={maxHeight}
            overscrollBehavior={
              overscrollBehavior ?? (scrollsVertically ? "contain" : false)
            }
          >
            {tableElement}
          </ScrollArea>
        ) : (
          tableElement
        );
    }

    return (
      <TableRootContext.Provider value={contextValue}>
        <TableColumnLabelsContext.Provider value={columnLabels}>
          {content}
        </TableColumnLabelsContext.Provider>
      </TableRootContext.Provider>
    );
  },
});
