import { defaultTokens } from "@/theme/defaults/tokens";
import { defaultSemanticTokens } from "@/theme/defaults/semanticTokens";
import { createKuiTwMerge } from "./createKuiTwMerge";

export const cn = createKuiTwMerge(defaultTokens, defaultSemanticTokens);
