"use client";

import type { ReactNode } from "react";

import {
  createComponent,
  createFromProps,
} from "@splenddev/kreativ-core/utils";

import { inputKindDefaults } from "./Input.constants";
import { inputKindIcons } from "./Input.icons";
import type { InputProps } from "./Input.types";
import { renderBaseInput } from "./Input.base";
import { SingleFormControlComponent } from "@/types";
import { useProviderDefaults } from "@splenddev/kreativ-core/hooks";

const InputBase = createComponent<InputProps, HTMLInputElement>({
  displayName: "Input",
  __kui: {
    role: "formControl",
    formControl: "single",
    supports: {
      disabled: true,
      invalid: true,
      required: true,
    },
    skeleton: "input-shaped",
    video: {
      id: "input",
      safe: true,
      acceptsChildren: false,
      motionGated: true,
      controlled: ["value"],
    },
    editableProps: [
      { prop: "variant", group: "Appearance", label: "Variant" },
      { prop: "rounded", group: "Appearance", label: "Rounded" },
      { prop: "fullWidth", group: "Layout", label: "Full width" },
      { prop: "kind", group: "Field", label: "Kind" },
      { prop: "hideKindIcon", group: "Field", label: "Hide kind icon" },
      { prop: "clearable", group: "Field", label: "Clearable" },
      { prop: "placeholder", group: "Content", label: "Placeholder" },
      { prop: "disabled", group: "State", label: "Disabled" },
      { prop: "isLoading", group: "State", label: "Loading" },
    ],
    typographyProp: {
      prop: "typography",
    },
    sizeProp: {
      prop: "size",
    },
  },
  render: (consumerProps, ref) => {
    const providerDefaults = useProviderDefaults("Input");
    const {
      kind = "text",
      hideKindIcon = false,
      type: typeProp,
      inputMode: inputModeProp,
      autoComplete: autoCompleteProp,
      placeholder: placeholderProp,
      startIcon,
      value,
      ...rest
    } = createFromProps<InputProps>({ providerDefaults, consumerProps });
    const kindDefaults = inputKindDefaults[kind];
    const KindIcon = inputKindIcons[kind];

    const resolvedStartIcon: ReactNode =
      startIcon ?? (!hideKindIcon && KindIcon ? <KindIcon /> : undefined);

    return renderBaseInput(
      {
        ...rest,
        type: typeProp ?? kindDefaults.type ?? "text",
        inputMode: inputModeProp ?? kindDefaults.inputMode,
        value,
        autoComplete: autoCompleteProp ?? kindDefaults.autoComplete,
        placeholder: placeholderProp ?? kindDefaults.placeholder,
        startIcon: resolvedStartIcon,
      },
      ref,
    );
  },
});

export const Input = InputBase as typeof InputBase &
  SingleFormControlComponent<InputProps>;
