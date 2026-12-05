/**
 * Stable symbols used to identify Table.Row / Table.HeaderCell / Table.Cell
 * element types when walking children (e.g. Table.Root's derivation walk
 * in Table.deriveTableInfo.ts). Each component attaches its marker as a
 * static property (`Component.__tableType = TABLE_ROW_TYPE`) after
 * creation; identity checks compare `child.type.__tableType` against the
 * marker rather than importing the component modules directly, avoiding
 * circular imports between e.g. Table.Root and Table.Row/HeaderCell.
 *
 * `createComponent()`'s forwardRef-wrapped components are OBJECTS at
 * runtime, not functions (same reason `hasKuiMeta()` in createComponent.ts
 * checks for an object, not a function) — hasTableType below must accept
 * both shapes for the same reason. An earlier draft only checked
 * `typeof type === "function"`, which silently failed on every real
 * component (all markers registered correctly, all lookups returned
 * false) — this was the actual root cause of the stack-mode label bug,
 * not a render-ordering issue as first suspected.
 */
export const TABLE_ROW_TYPE = Symbol("Table.Row");
export const TABLE_HEADER_TYPE = Symbol("Table.Header");
export const TABLE_BODY_TYPE = Symbol("Table.Body");
export const TABLE_HEADER_CELL_TYPE = Symbol("Table.HeaderCell");
export const TABLE_CELL_TYPE = Symbol("Table.Cell");

export function markTableType<T extends object>(component: T, marker: symbol): T {
  (component as unknown as Record<string, unknown>).__tableType = marker;
  return component;
}

export function hasTableType(type: unknown, marker: symbol): boolean {
  return (
    (typeof type === "function" || (typeof type === "object" && type !== null)) &&
    (type as Record<string, unknown>).__tableType === marker
  );
}
