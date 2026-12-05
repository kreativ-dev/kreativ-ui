"use client";

import { cn } from "@/theme";
import { createComponent } from "@splenddev/kreativ-core";
import { Checkbox, Input, Select } from "@/components";
import { useDataTableContext } from "./DataTable.context";
import type { DataTableFilterOwnProps } from "./DataTable.types";
import { Lock } from "lucide-react";

const ALL = "__all__";

export const DataTableFilter = createComponent<
  DataTableFilterOwnProps,
  HTMLDivElement
>({
  displayName: "DataTable.Filter",
  __kui: {
    role: "formControl",
    skeleton: "input-shaped",
  },
  render: (props, forwardedRef) => {
    const { column: columnId, className, size = "sm", ...rest } = props;
    const { columns, filters, setFilters } = useDataTableContext("Filter");

    const column = columns.find((c) => c.id === columnId);

    if (!column?.filter) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `<DataTable.Filter column="${columnId}" /> — no column with this id declares a \`filter\` config; nothing rendered.`,
        );
      }
      return null;
    }

    const value = filters[columnId];

    const setValue = (next: unknown) => {
      setFilters({ ...filters, [columnId]: next });
    };

    const wrapperProps = {
      ...rest,
      ref: forwardedRef,
      className: cn("kui-data-table-filter", className),
    };

    switch (column.filter.type) {
      case "select":
        return (
          <div {...wrapperProps}>
            <Select.Root
              value={(value as string) ?? ALL}
              onValueChange={(next) =>
                setValue(next === ALL ? undefined : next)
              }
              size={size}
            >
              <Select.Trigger startIcon={<Lock />} />
              <Select.Content>
                {[
                  { value: ALL, label: "All" },
                  ...(column.filter.options ?? []),
                ].map((opt) => (
                  <Select.Item value={opt.value}>{opt.label}</Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          </div>
        );

      case "multi-select": {
        const selectedValues = (value as string[]) ?? [];

        const toggle = (optionValue: string) => {
          const next = selectedValues.includes(optionValue)
            ? selectedValues.filter((v) => v !== optionValue)
            : [...selectedValues, optionValue];
          setValue(next);
        };

        return (
          <div
            {...wrapperProps}
            className={cn(
              "kui-data-table-filter flex flex-wrap gap-kui-3",
              className,
            )}
          >
            {column.filter.options?.map((option) => (
              <Checkbox
                key={option.value}
                // size={props.size}
                label={option.label}
                checked={selectedValues.includes(option.value)}
                onCheckedChange={() => toggle(option.value)}
              />
            ))}
          </div>
        );
      }

      case "number":
        return (
          <div {...wrapperProps}>
            <Input
              type="number"
              size={size}
              hideKindIcon
              value={value === undefined ? "" : String(value)}
              onChange={(e) =>
                setValue(
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
            />
          </div>
        );

      case "date":
        return (
          <div {...wrapperProps}>
            <Input
              type="date"
              size={size}
              hideKindIcon
              value={(value as string) ?? ""}
              onChange={(e) => setValue(e.target.value || undefined)}
            />
          </div>
        );

      case "text":
      default:
        return (
          <div {...wrapperProps}>
            <Input
              type="text"
              size={size}
              hideKindIcon
              value={(value as string) ?? ""}
              onChange={(e) => setValue(e.target.value || undefined)}
            />
          </div>
        );
    }
  },
});
