import { cn } from "@/utils/cn";
import { useSelectContext } from "./Select.context";
import type { SelectValueProps } from "./Select.types";

export function SelectValue({
  placeholder,
  className,
  style,
}: SelectValueProps) {
  const ctx = useSelectContext("SelectValue");

  const hasValue = ctx.selectedLabel != null;
  const label = hasValue ? ctx.selectedLabel : (placeholder ?? ctx.placeholder);

  return (
    <span
      data-placeholder={hasValue ? undefined : ""}
      className={cn(
        "block min-w-0 flex-1 truncate text-(length:--kui-select-font-size)",
        !hasValue && "text-kui-text-muted",
        className,
      )}
      style={style}
    >
      {label}
    </span>
  );
}
