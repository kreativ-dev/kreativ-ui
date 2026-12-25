import type {
  CollectionGroup,
  CollectionOption,
  CollectionOptionInput,
  CollectionOptions,
  CollectionSeparator,
  NormalizedCollectionEntry,
} from "./Collection.types";

function isGroup(entry: unknown): entry is CollectionGroup {
  return (
    typeof entry === "object" &&
    entry !== null &&
    "type" in entry &&
    entry.type === "group"
  );
}

function isSeparator(entry: unknown): entry is CollectionSeparator {
  return (
    typeof entry === "object" &&
    entry !== null &&
    "type" in entry &&
    entry.type === "separator"
  );
}

function normalizeOption(
  input: CollectionOptionInput,
  inheritedDisabled = false,
): CollectionOption {
  if (typeof input === "string" || typeof input === "number") {
    const value = String(input);

    return {
      value,
      label: value,
      textValue: value,
      disabled: inheritedDisabled,
    };
  }

  return {
    ...input,
    disabled: inheritedDisabled || Boolean(input.disabled),
  };
}

export function normalizeOptions(
  options?: CollectionOptions,
): NormalizedCollectionEntry[] {
  if (!options) return [];

  if (!Array.isArray(options)) {
    return Object.entries(options).map(([value, label]) => ({
      type: "option",
      option: {
        value,
        label,
        textValue: value,
      },
    }));
  }

  return options.map((entry) => {
    if (isGroup(entry)) {
      const disabled = Boolean(entry.disabled);

      return {
        type: "group",
        id: entry.id,
        label: entry.label,
        disabled,
        options: entry.options.map((option) =>
          normalizeOption(option, disabled),
        ),
      };
    }

    if (isSeparator(entry)) {
      return {
        type: "separator",
        id: entry.id,
      };
    }

    return {
      type: "option",
      option: normalizeOption(entry),
    };
  });
}
