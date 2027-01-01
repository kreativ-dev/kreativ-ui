"use client";

// Minimal stand-in Menu, used only to exercise OverflowGroup.Trigger/Content
// composition in this build's tests — NOT a real Menu implementation. Swap
// for the real Menu.Root/Trigger/Content (kreativ-ui-archive-3.md) before
// committing; this stub deliberately has no floating-ui positioning, no
// arrow-key roving, and no Sub/CheckboxItem/RadioItem support, since none of
// that is what's under test here.
import * as React from "react";
import { renderAsChild } from "../../primitives/asChild";

interface MenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

export function MenuRoot(props: { children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <MenuContext.Provider value={{ open, setOpen }}>{props.children}</MenuContext.Provider>
  );
}

export function MenuTrigger(props: { asChild?: boolean; children?: React.ReactNode }) {
  const ctx = React.useContext(MenuContext);
  if (!ctx) throw new Error("Menu.Trigger must be rendered inside Menu.Root.");

  const injectedProps = {
    onClick: () => ctx.setOpen(!ctx.open),
    "aria-expanded": ctx.open,
    "aria-haspopup": "menu" as const,
  };

  if (props.asChild) {
    return renderAsChild(props.children, injectedProps);
  }
  return <button {...injectedProps}>{props.children}</button>;
}

export function MenuContent(props: { children?: React.ReactNode }) {
  const ctx = React.useContext(MenuContext);
  if (!ctx) throw new Error("Menu.Content must be rendered inside Menu.Root.");
  if (!ctx.open) return null;
  return (
    <div role="menu" data-testid="menu-content">
      {props.children}
    </div>
  );
}

export const Menu = {
  Root: MenuRoot,
  Trigger: MenuTrigger,
  Content: MenuContent,
};
