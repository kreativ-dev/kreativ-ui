"use client";

import * as React from "react";
import { isDev } from "@/utils/env";

import { normalizeOptions } from "@/components/collections/normalizeOptions";
import { CollectionSeparator } from "@/components/collections/CollectionSeparator";

import { SelectRoot } from "./SelectRoot";
import type { SelectProps } from "./Select.types";
import { SelectTrigger } from "./SelectTrigger";
import { SelectContent } from "./SelectContent";
import { SelectItem } from "./SelectItem";
import { SelectValue } from "./SelectValue";
import { SelectGroup } from "./SelectGroup";
import { SelectLabel } from "./SelectLabel";

function SelectImpl(
  { options, children, label, ...rootProps }: SelectProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const childArray = React.Children.toArray(children);
  const compound = childArray.length > 0;

  if (isDev() && compound && options) {
    console.warn(
      "[kreativ-ui/Select]: options and children were both passed. Children are rendered; options are ignored.",
    );
  }

  const normalized = React.useMemo(() => normalizeOptions(options), [options]);

  return (
    <SelectRoot {...rootProps} ref={ref}>
      {compound ? (
        children
      ) : (
        <>
          {label && <Select.Label>{label}</Select.Label>}

          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {normalized.map((entry, index) => {
              if (entry.type === "separator") {
                return (
                  <CollectionSeparator key={entry.id ?? `separator-${index}`} />
                );
              }

              if (entry.type === "group") {
                return (
                  <SelectGroup
                    key={entry.id ?? `group-${index}`}
                    disabled={entry.disabled}
                  >
                    <SelectLabel>{String(entry.label)}</SelectLabel>

                    {entry.options.map((option) => (
                      <SelectItem
                        key={option.id ?? option.value}
                        value={option.value}
                        disabled={option.disabled}
                        textValue={option.textValue}
                        selectedLabel={option.label}
                      >
                        <SelectOptionContent option={option} />
                      </SelectItem>
                    ))}
                  </SelectGroup>
                );
              }

              const { option } = entry;

              return (
                <SelectItem
                  key={option.id ?? option.value}
                  value={option.value}
                  disabled={option.disabled}
                  textValue={option.textValue}
                  selectedLabel={option.label}
                >
                  <SelectOptionContent option={option} />
                </SelectItem>
              );
            })}
          </SelectContent>
        </>
      )}
    </SelectRoot>
  );
}

function SelectOptionContent({
  option,
}: {
  option: {
    label: React.ReactNode;
    description?: React.ReactNode;
    startContent?: React.ReactNode;
    endContent?: React.ReactNode;
  };
}) {
  const hasSecondaryContent =
    option.description != null ||
    option.startContent != null ||
    option.endContent != null;

  if (!hasSecondaryContent) {
    return <>{option.label}</>;
  }

  return (
    <span className="flex w-full min-w-0 items-center gap-2">
      {option.startContent != null && (
        <span className="inline-flex shrink-0 items-center">
          {option.startContent}
        </span>
      )}

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{option.label}</span>

        {option.description != null && (
          <span className="truncate text-xs font-normal text-kui-text-muted">
            {option.description}
          </span>
        )}
      </span>

      {option.endContent != null && (
        <span className="ml-auto inline-flex shrink-0 items-center">
          {option.endContent}
        </span>
      )}
    </span>
  );
}

const SelectForwardRef = React.forwardRef(SelectImpl);

export const Select = Object.assign(SelectForwardRef, {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
  Value: SelectValue,
  Group: SelectGroup,
  Label: SelectLabel,
  __kui: { formControl: "compound" as const },
});
