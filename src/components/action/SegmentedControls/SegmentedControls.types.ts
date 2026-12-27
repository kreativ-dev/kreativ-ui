import type * as React from "react";

export interface SegmentedControlsOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface SegmentedControlsBaseProps {
  /** Controls the whole group; cascades to every item via FormField's disabled cascade. */
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  /** Gates the sliding-indicator transition, same convention as Input/Button's `motion` prop. */
  motion?: boolean;
  name?: string;
  className?: string;
  "aria-label"?: string;
}

export interface SegmentedControlsProps extends SegmentedControlsBaseProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SegmentedControlsOption[];
}

export interface SegmentedControlsRootProps extends SegmentedControlsBaseProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

export interface SegmentedControlsItemProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "onChange"
> {
  value: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface SegmentedControlsContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
  disabled: boolean;
  size: "sm" | "md" | "lg";
  motion: boolean;
  name?: string;
  registerItem: (value: string, el: HTMLButtonElement | null) => void;
  activeRef: React.RefObject<HTMLDivElement | null>;
}
