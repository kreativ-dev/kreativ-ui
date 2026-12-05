import { defineTypography } from "@splenddev/kreativ-core";

export const defaultTypography = defineTypography({
  // ── Display + headings (Heading reads h1–h6 by level) ─────────────
  display: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.5xl}",
    fontWeight: "{fontWeights.bold}",
    lineHeight: "{lineHeights.tight}",
    letterSpacing: "{letterSpacings.tighter}",
  },
  h1: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.4xl}",
    fontWeight: "{fontWeights.bold}",
    lineHeight: "{lineHeights.tight}",
    letterSpacing: "{letterSpacings.tighter}",
  },
  h2: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.3xl}",
    fontWeight: "{fontWeights.bold}",
    lineHeight: "{lineHeights.tight}",
    letterSpacing: "{letterSpacings.tight}",
  },
  h3: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.2xl}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.tight}",
    letterSpacing: "{letterSpacings.tighter}",
  },
  h4: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.xl}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.tight}",
  },
  h5: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.lg}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.normal}",
  },
  h6: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.md}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.normal}",
  },

  // kept for existing consumers
  heading: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.2xl}",
    fontWeight: "{fontWeights.bold}",
    lineHeight: "{lineHeights.tight}",
  },
  headingSmall: {
    fontFamily: "{fonts.heading}",
    fontSize: "{fontSizes.xl}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.tight}",
  },

  // ── Body ──────────────────────────────────────────────────────────
  lead: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.xl}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.relaxed}",
  },
  bodyLarge: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.lg}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  body: {
    fontFamily: "{fonts.body}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  bodySmall: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.sm}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },

  // ── UI text ───────────────────────────────────────────────────────
  label: {
    fontFamily: "{fonts.body}",
    fontWeight: "{fontWeights.medium}",
    lineHeight: "{lineHeights.normal}",
  },
  labelSmall: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.sm}",
    fontWeight: "{fontWeights.medium}",
    lineHeight: "{lineHeights.normal}",
  },
  overline: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.xs}",
    fontWeight: "{fontWeights.semibold}",
    lineHeight: "{lineHeights.normal}",
    letterSpacing: "{letterSpacings.wide}",
  },
  caption: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.xs}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  mono: {
    fontFamily: "{fonts.mono}",
    fontSize: "{fontSizes.xs}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  monoLarge: {
    fontFamily: "{fonts.mono}",
    fontSize: "{fontSizes.sm}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },

  // ── Size scale (consumed by useSizeStyle / sizeProp) ──────────────
  sizeXs: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.xs}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  sizeSm: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.sm}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  sizeMd: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.md}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  sizeLg: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.lg}",
    fontWeight: "{fontWeights.normal}",
    lineHeight: "{lineHeights.normal}",
  },
  sizeXl: {
    fontFamily: "{fonts.body}",
    fontSize: "{fontSizes.xl}",
    fontWeight: "{fontWeights.medium}",
    lineHeight: "{lineHeights.tight}",
  },
});
