import type { AnchorHTMLAttributes, ElementType } from "react";
import type {
  BaseProps,
  VariantProps,
  DisabledProps,
  ColorProps,
} from "@splenddev/kreativ-core/types";
import { linkVariants, linkColors } from "@/theme/defaults/recipes/link";

export type LinkVariant = keyof typeof linkVariants;
export type LinkColor = keyof typeof linkColors;

export interface LinkProps
  extends
    BaseProps,
    VariantProps<LinkVariant>,
    ColorProps<LinkColor>,
    DisabledProps,
    Omit<
      AnchorHTMLAttributes<HTMLAnchorElement>,
      "color" | "className" | "style" | "children"
    > {
  /** Polymorphic root, e.g. Next.js Link or React Router Link. */
  as?: ElementType;
  /** @default "hover" */
  underline?: "always" | "hover" | "none";
  /** Adds target=_blank, rel=noopener, and an external-link icon affordance. */
  external?: boolean;
  externalLabel?: string;
}
