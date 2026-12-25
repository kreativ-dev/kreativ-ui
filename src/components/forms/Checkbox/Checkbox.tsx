"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { Check, Minus } from "lucide-react";

import {
  createComponent,
  createFromProps,
  useTheme,
} from "@splenddev/kreativ-core";
import {
  useProviderDefaults,
  useSizeStyle,
} from "@splenddev/kreativ-core/hooks";

import { cn } from "@/utils/cn";
import { composeRefs } from "@/utils";
import { useOptionalFormField } from "../FormField/FormField.context";
import type { CheckboxProps } from "./Checkbox.types";
import { useStatusTransition } from "@/hooks";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { isDev } from "@/utils/env";
import { isMotionGated } from "@/utils";

export const Checkbox = createComponent<CheckboxProps, HTMLInputElement>({
  displayName: "Checkbox",
  __kui: {
    role: "formControl",
    formControl: "single",
    supports: { disabled: true, invalid: true, required: true, readOnly: true },
    skeleton: "input-shaped",
    video: {
      id: "checkbox",
      safe: true,
      acceptsChildren: false,
      interactionStates: ["focus"],
      controlled: ["checked", "disabled", "indeterminate"],
      motionGated: true,
    },
  },
  render: (consumerProps, ref) => {
    const autoId = useId();
    const field = useOptionalFormField();
    const { theme } = useTheme();
    const providerDefaults = useProviderDefaults("Checkbox");
    const {
      className,
      checked: checkedProp,
      defaultChecked,
      onCheckedChange,
      indeterminate = false,
      size = "sm",
      error,
      success,
      status,
      disabled,
      label,
      description,
      id: externalId,
      readOnly,
      onChange: onChangeProp,
      required,
      ...props
    } = createFromProps<CheckboxProps>({ providerDefaults, consumerProps });

    const id = field?.id ?? externalId ?? autoId;
    const isDisabled = disabled || Boolean(field?.disabled);
    const isReadOnly = readOnly || Boolean(field?.readOnly);

    const inputRef = useRef<HTMLInputElement>(null);

    const [internalChecked, setInternalChecked] = useState(
      defaultChecked ?? false,
    );

    const isControlled = checkedProp !== undefined;
    const checked = isControlled ? checkedProp : internalChecked;

    const hasWarned = useRef(false);

    useEffect(() => {
      if (!isDev() || hasWarned.current) return;

      if (label && field?.hasExternalLabel) {
        console.warn(
          "[kreativ-ui/Checkbox]: this checkbox has both a label prop and a FormField.Label ancestor. " +
            "Checkbox owns its label. Use the Checkbox label prop instead of FormField.Label.",
        );

        hasWarned.current = true;
      }
    }, [label, field?.hasExternalLabel]);

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const isInvalid = error ?? field?.invalid ?? false;
    const isSuccess = success ?? false;

    const state = status
      ? status
      : isInvalid
        ? "error"
        : isSuccess
          ? "success"
          : "none";

    const hasLabels = label || description;

    const {
      style: sizeStyle,
      iconSize,
      fontSize,
    } = useSizeStyle(size, !hasLabels, "checkbox", {
      widthFromHeight: true,
      sizeOffset: "10px",
      includeWidth: true,
    });

    const checkboxClasses = resolveRecipe(theme.recipes.Checkbox, {
      state,
      checked: checked || indeterminate,
      disabled: !!isDisabled,
      readOnly: !!isReadOnly,
    });

    const statusTransition = useStatusTransition(state);
    const motionGated = isMotionGated(props);

    const descriptionId = description ? `${id}-description` : undefined;

    const describedBy =
      [field?.describedBy, descriptionId].filter(Boolean).join(" ") ||
      undefined;

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      if (isReadOnly) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const nextChecked = event.target.checked;

      if (!isControlled) {
        setInternalChecked(nextChecked);
      }

      onCheckedChange?.(nextChecked);
      onChangeProp?.(event);
    }

    const wasInvalidRef = useRef(isInvalid);

    useEffect(() => {
      const justBecameInvalid = isInvalid && !wasInvalidRef.current;

      wasInvalidRef.current = isInvalid;

      if (!justBecameInvalid || motionGated) {
        return;
      }

      inputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, [isInvalid, motionGated]);

    return (
      <div
        className={cn(
          "inline-flex items-start gap-2",
          isDisabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <div className="relative inline-flex shrink-0">
          <input
            {...props}
            ref={composeRefs(inputRef, ref)}
            id={id}
            type="checkbox"
            checked={checked}
            disabled={isDisabled}
            readOnly={isReadOnly}
            aria-readonly={isReadOnly || undefined}
            required={required ?? field?.required}
            onChange={handleChange}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy}
            data-invalid={isInvalid || undefined}
            data-readonly={isReadOnly || undefined}
            className={cn(
              "peer absolute inset-0 z-10 m-0 h-full w-full",
              "cursor-pointer opacity-0",
              isReadOnly && "cursor-default",
              "disabled:cursor-not-allowed",
            )}
          />

          <span
            aria-hidden="true"
            className={checkboxClasses}
            style={sizeStyle}
            data-state-transition={motionGated ? undefined : statusTransition}
          >
            <span className="absolute inset-0 flex items-center justify-center shrink-0">
              {indeterminate ? (
                <Minus strokeWidth={3} size={iconSize} />
              ) : checked ? (
                <Check strokeWidth={3} size={iconSize} />
              ) : null}
            </span>
          </span>
        </div>

        {hasLabels && (
          <label
            htmlFor={id}
            className={cn(
              "flex flex-col gap-px",
              !isDisabled && !isReadOnly && "cursor-pointer",
            )}
          >
            {label && (
              <span className="text-kui-text" style={{ fontSize }}>
                {label}
              </span>
            )}

            {description && (
              <span
                id={descriptionId}
                className="text-kui-text-muted"
                style={{
                  fontSize: fontSize ? `calc(${fontSize} - 1px)` : undefined,
                }}
              >
                {description}
              </span>
            )}
          </label>
        )}
      </div>
    );
  },
});
