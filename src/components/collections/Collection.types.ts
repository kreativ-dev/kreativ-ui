import type { ReactNode } from "react";

export type CollectionPrimitive = string | number;

export interface CollectionOption {
  value: string;
  label: ReactNode;
  textValue?: string;
  description?: ReactNode;
  startContent?: ReactNode;
  endContent?: ReactNode;
  disabled?: boolean;
  id?: string;
}

export type CollectionOptionInput = CollectionPrimitive | CollectionOption;

export interface CollectionGroup {
  type: "group";
  label: ReactNode;
  options: readonly CollectionOptionInput[];
  disabled?: boolean;
  id?: string;
}

export interface CollectionSeparator {
  type: "separator";
  id?: string;
}

export type CollectionEntryInput =
  | CollectionOptionInput
  | CollectionGroup
  | CollectionSeparator;

export type CollectionOptions =
  | readonly CollectionEntryInput[]
  | Readonly<Record<string, ReactNode>>;

export type NormalizedCollectionEntry =
  | { type: "option"; option: CollectionOption }
  | {
      type: "group";
      id?: string;
      label: ReactNode;
      disabled: boolean;
      options: CollectionOption[];
    }
  | { type: "separator"; id?: string };
