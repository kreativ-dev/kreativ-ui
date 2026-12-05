import { createContext, useContext } from "react";
import type { BaseColor, StickyEdge, TableResponsive, TableVariant } from "./Table.types";

export interface TableRootContextValue {
  variant: TableVariant;
  color?: BaseColor;
  responsive: TableResponsive;
  showColumnBorder: boolean;
  /** True when Table.Header has `sticky` set — derived by Root, informs ScrollArea's direction switch and HeaderCell/Cell corner detection. */
  hasStickyHeader: boolean;
  hasStickyColumn: boolean;
}

export const TableRootContext = createContext<TableRootContextValue | null>(null);

export function useTableRootContext(componentName: string): TableRootContextValue {
  const ctx = useContext(TableRootContext);
  if (!ctx) {
    throw new Error(`<Table.${componentName} /> must be rendered inside <Table.Root>.`);
  }
  return ctx;
}

/**
 * Column-label registry, keyed by column index. Populated ONCE by
 * Table.Root, synchronously, during Root's own render — derived from
 * Root's full children tree via deriveHeaderInfo() before Root renders
 * any of its subtree. Read-only from every consumer's perspective (Row,
 * Cell); nothing downstream mutates this map.
 *
 * This supersedes an earlier design where the map was a registry mutated
 * by Table.Header via a useLayoutEffect — that approach raced Table.Cell's
 * own render (effects commit after the initial render pass, but Cell read
 * the registry DURING that same pass, so labels were empty on first
 * render). Deriving from Root's children up front removes the race
 * entirely: by the time Header/Row/Cell render at all, the map already
 * has its final values for this render pass.
 */
export interface ColumnLabelInfo {
  stackLabel?: string;
  /** Only set when the HeaderCell's children resolved to a plain string. */
  childrenAsString?: string;
  sticky?: StickyEdge;
}

const EMPTY_COLUMN_LABELS: ReadonlyMap<number, ColumnLabelInfo> = new Map();

export const TableColumnLabelsContext = createContext<
  ReadonlyMap<number, ColumnLabelInfo>
>(EMPTY_COLUMN_LABELS);

export function useTableColumnLabels(): ReadonlyMap<number, ColumnLabelInfo> {
  return useContext(TableColumnLabelsContext);
}

export interface TableStackContextValue {
  /** Inherited from Table.Body; a Row-level stackAreas prop overrides this. */
  stackAreas?: string;
}

export const TableStackContext = createContext<TableStackContextValue>({});

export function useTableStackContext(): TableStackContextValue {
  return useContext(TableStackContext);
}
