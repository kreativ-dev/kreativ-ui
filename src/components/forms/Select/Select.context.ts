"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { InputVariant } from "../Input/Input.types";
import { SizeProps } from "@splenddev/kreativ-core";

export interface SelectItemMeta {
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectContextValue extends SizeProps {
  value?: string;
  select: (value: string, label: ReactNode) => void;
  disabled: boolean;
  variant: InputVariant;
  rounded?: boolean;
  triggerId: string;
  labelId?: string;
  describedBy?: string;
  tabIndex?: number;
  required?: boolean;
  isInvalid: boolean;
  isSuccess: boolean;
  selectedLabel?: ReactNode;
  placeholder?: string;
  clearable: boolean;
  onClear: () => void;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export function useSelectContext(componentName: string) {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error(`<${componentName} /> must be rendered inside <Select>.`);
  }
  return ctx;
}

export const SelectGroupContext = createContext<{
  labelId: string;
  disabled: boolean;
  setHasLabel: (id: string) => void;
} | null>(null);
