import { InputGroupRoot } from "./InputGroup.Root";
import { InputGroupItem } from "./InputGroup.Item";
import { InputGroupAction } from "./InputGroup.Action";
import { InputGroupSeparator } from "./InputGroup.Separator";

/**
 * Segmented input composed of multiple discrete fields combining
 * into one logical value (e.g. date-of-birth day/month/year, RGB
 * r/g/b) — analogous to ButtonGroup but value-owning rather than
 * purely visual grouping.
 *
 * InputGroup.Root has NO value/onValueChange of its own — it's a
 * pure cascade/grouping context. Value assembly happens via the
 * useInputGroupValues() hook, reading each Item's independently-
 * controlled value.
 *
 * Usage:
 * <InputGroup size="sm">
 *   <InputGroup.Item name="day"><Input placeholder="DD" /></InputGroup.Item>
 *   <InputGroup.Separator>/</InputGroup.Separator>
 *   <InputGroup.Item name="month"><Input placeholder="MM" /></InputGroup.Item>
 *   <InputGroup.Separator>/</InputGroup.Separator>
 *   <InputGroup.Item name="year"><Input placeholder="YYYY" /></InputGroup.Item>
 *   <InputGroup.Action><Button aria-label="Clear" onClick={clear} /></InputGroup.Action>
 * </InputGroup>
 *
 * const { keyed } = useInputGroupValues(); // { day, month, year }
 */
export const InputGroup = Object.assign(InputGroupRoot, {
  Root: InputGroupRoot,
  Item: InputGroupItem,
  Action: InputGroupAction,
  Separator: InputGroupSeparator,
});

export { useInputGroupValues } from "./useInputGroupValues";
export type { InputGroupValuesResult } from "./useInputGroupValues";
export type { InputGroupRootProps } from "./InputGroup.Root";
export type { InputGroupItemProps } from "./InputGroup.Item";
export type { InputGroupActionProps } from "./InputGroup.Action";
export type { InputGroupSize, InputGroupOrientation } from "./InputGroup.context";
