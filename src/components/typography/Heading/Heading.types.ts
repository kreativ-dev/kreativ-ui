import type { TextProps } from "../Text/Text.types";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps extends Omit<TextProps, "as"> {
  /** Semantic level, picks the h1-h6 tag and the default typography */
  level?: HeadingLevel;
  /** Override the rendered tag without changing the look (e.g. an h2-styled h3) */
  as?: TextProps["as"];
  /** Apply text-wrap: balance to avoid orphaned words */
  balance?: boolean;
}
