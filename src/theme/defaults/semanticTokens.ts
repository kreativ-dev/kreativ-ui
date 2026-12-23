import type { SemanticTokens } from "@splenddev/kreativ-core/types";
import { defineSemanticToken } from "@splenddev/kreativ-core";

export const defaultSemanticTokens = {
  colors: {
    brand: defineSemanticToken("{colors.blue.500}", "{colors.blue.400}"),

    brandHover: defineSemanticToken("{colors.blue.600}", "{colors.blue.300}"),

    brandFg: defineSemanticToken("{colors.white}"),

    background: defineSemanticToken("{colors.gray.50}", "{colors.gray.950}"),

    overlay: defineSemanticToken("{colors.black}", "{colors.black}"),

    surface: defineSemanticToken("{colors.white}", "{colors.gray.900}"),

    surfaceRaised: defineSemanticToken(
      "{colors.gray.100}",
      "{colors.gray.800}",
    ),

    surfaceSunken: defineSemanticToken(
      "{colors.gray.200}",
      "{colors.gray.950}",
    ),

    light: defineSemanticToken("{colors.white}"),

    dark: defineSemanticToken("{colors.black}"),

    border: defineSemanticToken("{colors.gray.200}", "{colors.gray.600}"),

    text: defineSemanticToken("{colors.gray.900}", "{colors.gray.50}"),

    textMuted: defineSemanticToken("{colors.gray.500}", "{colors.gray.400}"),

    destructive: defineSemanticToken("{colors.red.500}", "{colors.red.400}"),

    destructiveFg: defineSemanticToken("{colors.white}"),

    destructiveHover: defineSemanticToken(
      "{colors.red.600}",
      "{colors.red.300}",
    ),

    success: defineSemanticToken("{colors.green.500}", "{colors.green.400}"),

    successFg: defineSemanticToken("{colors.white}"),

    successHover: defineSemanticToken(
      "{colors.green.600}",
      "{colors.green.300}",
    ),

    warning: defineSemanticToken("{colors.amber.500}", "{colors.amber.400}"),

    warningFg: defineSemanticToken("{colors.black}"),

    warningHover: defineSemanticToken(
      "{colors.amber.600}",
      "{colors.amber.300}",
    ),

    info: defineSemanticToken("{colors.cyan.500}", "{colors.cyan.400}"),

    infoFg: defineSemanticToken("{colors.white}"),

    infoHover: defineSemanticToken("{colors.cyan.600}", "{colors.cyan.300}"),

    shadowColor: defineSemanticToken("{colors.gray.200}", "{colors.gray.600}"),

    syntaxKeyword: defineSemanticToken(
      "{colors.violet.700}",
      "{colors.violet.300}",
    ),

    syntaxComment: defineSemanticToken(
      "{colors.gray.500}",
      "{colors.gray.500}",
    ),

    syntaxVariable: defineSemanticToken(
      "{colors.gray.800}",
      "{colors.gray.200}",
    ),

    syntaxOperator: defineSemanticToken(
      "{colors.violet.700}",
      "{colors.violet.300}",
    ),

    syntaxPunctuation: defineSemanticToken(
      "{colors.gray.600}",
      "{colors.gray.400}",
    ),

    syntaxString: defineSemanticToken(
      "{colors.green.700}",
      "{colors.green.300}",
    ),

    syntaxNumber: defineSemanticToken(
      "{colors.orange.700}",
      "{colors.orange.300}",
    ),

    syntaxFunction: defineSemanticToken(
      "{colors.blue.700}",
      "{colors.blue.300}",
    ),

    syntaxType: defineSemanticToken("{colors.cyan.700}", "{colors.cyan.300}"),

    syntaxProperty: defineSemanticToken(
      "{colors.blue.700}",
      "{colors.blue.300}",
    ),

    syntaxConstant: defineSemanticToken(
      "{colors.orange.700}",
      "{colors.orange.300}",
    ),

    syntaxTag: defineSemanticToken("{colors.red.700}", "{colors.red.300}"),

    syntaxAttribute: defineSemanticToken(
      "{colors.cyan.700}",
      "{colors.cyan.300}",
    ),
  },
} satisfies SemanticTokens;
