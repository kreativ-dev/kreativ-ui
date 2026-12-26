"use client";
import * as React from "react";
import {
  StatHelpText,
  StatIndicator,
  StatLabel,
  StatValue,
} from "./Stat.parts";
import type { StatRootProps } from "./Stat.types";
import {
  createComponent,
  warnOnFlatCompoundConflict,
} from "@splenddev/kreativ-core";
import { isDev } from "@/utils/env";
import { useStatRecipe } from "./Stat.recipe";

function findChildOfType(
  children: React.ReactNode,
  type: React.ElementType,
): React.ReactElement | undefined {
  let found: React.ReactElement | undefined;
  React.Children.forEach(children, (child) => {
    if (found) return;
    if (React.isValidElement(child) && child.type === type) {
      found = child;
    }
  });
  return found;
}

export const StatRoot = createComponent<StatRootProps, HTMLDivElement>({
  displayName: "Stat",
  __kui: { role: "display", skeleton: "preserve" },
  render: (
    { label, value, helpText, trend, trendValue, className, children, ...rest },
    ref,
  ) => {
    const labelChild = findChildOfType(children, StatLabel);
    const valueChild = findChildOfType(children, StatValue);
    const helpTextChild = findChildOfType(children, StatHelpText);
    const indicatorChild = findChildOfType(children, StatIndicator);

    if (isDev()) {
      warnOnFlatCompoundConflict({
        flatValue: label,
        hasFlatValue: label !== undefined,
        children,
        matchType: StatLabel,
        componentName: "Stat",
        propName: "label",
        childName: "Stat.Label",
      });
      warnOnFlatCompoundConflict({
        flatValue: value,
        hasFlatValue: value !== undefined,
        children,
        matchType: StatValue,
        componentName: "Stat",
        propName: "value",
        childName: "Stat.Value",
      });
      warnOnFlatCompoundConflict({
        flatValue: helpText,
        hasFlatValue: helpText !== undefined,
        children,
        matchType: StatHelpText,
        componentName: "Stat",
        propName: "helpText",
        childName: "Stat.HelpText",
      });
      warnOnFlatCompoundConflict({
        flatValue: trend,
        hasFlatValue: trend !== undefined,
        children,
        matchType: StatIndicator,
        componentName: "Stat",
        propName: "trend",
        childName: "Stat.Indicator",
      });
    }

    const passthroughChildren = React.Children.toArray(children).filter(
      (child) =>
        !(
          React.isValidElement(child) &&
          (child.type === StatLabel ||
            child.type === StatValue ||
            child.type === StatHelpText ||
            child.type === StatIndicator)
        ),
    );

    const resolvedLabel =
      labelChild ??
      (label !== undefined ? <StatLabel>{label}</StatLabel> : null);
    const resolvedValue =
      valueChild ??
      (value !== undefined ? <StatValue>{value}</StatValue> : null);
    const resolvedHelpText =
      helpTextChild ??
      (helpText !== undefined ? <StatHelpText>{helpText}</StatHelpText> : null);
    const resolvedIndicator =
      indicatorChild ??
      (trend !== undefined ? (
        <StatIndicator trend={trend}>{trendValue}</StatIndicator>
      ) : null);

    return (
      <div ref={ref} className={useStatRecipe("StatRoot", className)} {...rest}>
        {resolvedLabel}
        {resolvedValue}
        {resolvedIndicator}
        {resolvedHelpText}
        {passthroughChildren}
      </div>
    );
  },
});
