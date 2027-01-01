import { MotionGatedProps } from "@/types";

export function isMotionGated(props: MotionGatedProps): boolean {
  return (
    props["data-kui-motion-gated"] === true ||
    props["data-kui-motion-gated"] === "true"
  );
}

export function stableHash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = (h * 33) ^ input.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}
