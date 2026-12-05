import { defineRecipe } from "@splenddev/kreativ-core";
import { createColorVariants } from "./colorVariant";

export const linkBase = [
  "kui-link rounded-sm underline-offset-2",
  "transition-colors motion-reduce:transition-none",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kui-brand",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
].join(" ");

export const linkVariants = {
  solid: "",
  soft: "px-1 -mx-1",
  outline: "",
  ghost: "",
} as const;

export const linkColors = {
  brand: {
    solid: "text-kui-brand hover:text-kui-brand-hover",
    soft: "text-kui-brand hover:text-kui-brand-hover hover:bg-kui-brand/10",
    outline:
      "text-kui-text-muted decoration-kui-brand/40 hover:text-kui-brand hover:decoration-kui-brand",
    ghost: "text-inherit hover:text-kui-brand",
  },
  destructive: {
    solid: "text-kui-destructive hover:text-kui-destructive-hover",
    soft: "text-kui-destructive hover:text-kui-destructive-hover hover:bg-kui-destructive/10",
    outline:
      "text-kui-text-muted decoration-kui-destructive/40 hover:text-kui-destructive hover:decoration-kui-destructive",
    ghost: "text-inherit hover:text-kui-destructive",
  },
  success: {
    solid: "text-kui-success hover:text-kui-success-hover",
    soft: "text-kui-success hover:text-kui-success-hover hover:bg-kui-success/10",
    outline:
      "text-kui-text-muted decoration-kui-success/40 hover:text-kui-success hover:decoration-kui-success",
    ghost: "text-inherit hover:text-kui-success",
  },
  warning: {
    solid: "text-kui-warning hover:text-kui-warning-hover",
    soft: "text-kui-warning hover:text-kui-warning-hover hover:bg-kui-warning/10",
    outline:
      "text-kui-text-muted decoration-kui-warning/40 hover:text-kui-warning hover:decoration-kui-warning",
    ghost: "text-inherit hover:text-kui-warning",
  },
  info: {
    solid: "text-kui-info hover:text-kui-info-hover",
    soft: "text-kui-info hover:text-kui-info-hover hover:bg-kui-info/10",
    outline:
      "text-kui-text-muted decoration-kui-info/40 hover:text-kui-info hover:decoration-kui-info",
    ghost: "text-inherit hover:text-kui-info",
  },
  neutral: {
    solid: "text-kui-text hover:text-kui-text-muted",
    soft: "text-kui-text hover:bg-kui-surface-raised",
    outline:
      "text-kui-text-muted decoration-kui-border hover:text-kui-text hover:decoration-kui-text",
    ghost: "text-inherit hover:text-kui-text",
  },
  inherit: {
    solid: "[color:var(--kui-inherit-fg)] hover:opacity-80",
    soft: "[color:var(--kui-inherit-fg)] hover:[background-color:var(--kui-inherit-soft-bg)]",
    outline: "[color:var(--kui-inherit-fg)] opacity-80 hover:opacity-100",
    ghost: "[color:var(--kui-inherit-fg)] hover:opacity-80",
  },
} as const;

const { colors, compoundVariants } = createColorVariants(linkColors);

export const linkRecipe = defineRecipe({
  base: linkBase,
  variants: {
    variant: linkVariants,
    color: colors,
    underline: {
      always: "underline",
      hover: "no-underline hover:underline",
      none: "no-underline",
    },
    disabled: {
      true: "pointer-events-none opacity-50",
      false: "",
    },
  },
  defaultVariants: {
    variant: "solid",
    color: "brand",
    underline: "hover",
    disabled: false,
  },
  compoundVariants,
});
