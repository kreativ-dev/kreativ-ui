import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from "react";
import type { InputVariant } from "../Input/Input.types";
import type {
  BaseProps,
  ClearableProps,
  DisabledProps,
  SizeProps,
  StateProps,
  Styleable,
  ValueProps,
  VariantProps,
} from "@splenddev/kreativ-core";
import { ItemBaseProps } from "@/components/overlays/Menu/Menu";
import type {
  CollectionOptions,
  CollectionOption,
} from "@/components/collections/Collection.types";

export interface SelectRootProps
  extends
    Omit<
      HTMLAttributes<HTMLDivElement>,
      "onChange" | "children" | "defaultValue"
    >,
    Omit<BaseProps, "children">,
    SizeProps,
    ValueProps<string | undefined>,
    VariantProps<InputVariant>,
    DisabledProps,
    Omit<ClearableProps, "onClear">,
    Omit<StateProps, "warning" | "scrollIntoViewOnError"> {
  rounded?: boolean;
  placeholder?: string;
  required?: boolean;
  name?: string;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface SelectTriggerProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "className">,
    Styleable {
  startIcon?: ReactNode;
}

export interface SelectItemProps
  extends Omit<ItemBaseProps, "children">, Styleable {
  value: string;
  children: ReactNode;
  /** Internal label displayed in the trigger after selection. */
  selectedLabel?: ReactNode;
}

export interface SelectContentProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "className">, Styleable {
  maxHeight?: number | string;
}

export interface SelectValueProps extends Styleable {
  placeholder?: string;
  style?: CSSProperties;
}

export interface SelectGroupProps
  extends Styleable, Required<Pick<BaseProps, "children">>,DisabledProps {}

export interface SelectLabelProps
  extends Styleable, Required<Pick<BaseProps, "children">> {}

export type SelectOption = CollectionOption;
export type SelectOptions = CollectionOptions;

export interface SelectProps extends Omit<SelectRootProps, "children"> {
  options?: SelectOptions;
  children?: ReactNode;
  label?: ReactNode;
}
