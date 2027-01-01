"use client";

import { OverflowGroupRoot } from "./OverflowGroup.Root";
import { OverflowGroupItem } from "./OverflowGroup.Item";
import { OverflowGroupOverflow } from "./OverflowGroup.Overflow";
import { OverflowGroupTrigger } from "./OverflowGroup.Trigger";
import { OverflowGroupContent } from "./OverflowGroup.Content";

/**
 * Pure layout/measurement primitive — decides which Items fit and which
 * overflow; carries no keyboard/selection logic of its own. Compose
 * Trigger/Content with a real menu (e.g. Menu.Root/Menu.Trigger/Menu.Content)
 * for keyboard-navigable overflow behavior.
 *
 * @example
 * <OverflowGroup.Root orientation="horizontal" gap="sm">
 *   <OverflowGroup.Item priority={100}><Button>Save</Button></OverflowGroup.Item>
 *   <OverflowGroup.Item priority={80} label="Undo"><Button variant="outline">Undo</Button></OverflowGroup.Item>
 *   <OverflowGroup.Item priority={20} label="Settings"><Button variant="ghost">Settings</Button></OverflowGroup.Item>
 *
 *   <OverflowGroup.Overflow>
 *     <Menu.Root>
 *       <Menu.Trigger asChild>
 *         <OverflowGroup.Trigger asChild>
 *           <IconButton aria-label="More actions">⋯</IconButton>
 *         </OverflowGroup.Trigger>
 *       </Menu.Trigger>
 *       <Menu.Content>
 *         <OverflowGroup.Content />
 *       </Menu.Content>
 *     </Menu.Root>
 *   </OverflowGroup.Overflow>
 * </OverflowGroup.Root>
 */
export const OverflowGroup = {
  Root: OverflowGroupRoot,
  Item: OverflowGroupItem,
  Overflow: OverflowGroupOverflow,
  Trigger: OverflowGroupTrigger,
  Content: OverflowGroupContent,
};
