import { cn } from "@/theme";
import { ChevronDown, ChevronUp } from "lucide-react";

export function SortIndicator({
  direction,
}: {
  direction: "asc" | "desc" | null;
}) {
  return (
    <span className="inline-flex flex-col -space-y-1.5" aria-hidden>
      <ChevronUp
        size={12}
        strokeWidth={2.5}
        className={cn(
          "transition-colors",
          direction === "asc" ? "text-kui-text" : "text-kui-text-muted/40",
        )}
      />
      <ChevronDown
        size={12}
        strokeWidth={2.5}
        className={cn(
          "transition-colors",
          direction === "desc" ? "text-kui-text" : "text-kui-text-muted/40",
        )}
      />
    </span>
  );
}
