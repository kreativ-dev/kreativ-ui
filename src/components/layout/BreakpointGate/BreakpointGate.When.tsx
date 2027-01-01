"use client";

import * as React from "react";
import { createComponent, composeRefs } from "@splenddev/kreativ-core";
import {
  WhenConditionProps,
  resolveVisibleRanges,
  rangesToMediaCSS,
  conditionClassName,
} from "./BreakpointGate.rules";
import { ensureRuleInserted } from "./BreakpointGate.sheet";
import { resolveBreakpointToken } from "@/theme/resolveBreakpointToken";
import { defaultBreakpoints } from "@/theme/breakpoints";

export interface BreakpointGateWhenProps extends WhenConditionProps {
  /** Content shown only while a visible breakpoint range is active. */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Video-safety metadata, same contract as other __kui.video-bearing
   * components (Dialog/LightBox/Carousel precedent) — flags this part as a
   * safe inclusion target for Kreativ Forge's automated marketing-video
   * capture pipeline.
   */
  "data-kui-video-safe"?: boolean;
}

export const BreakpointGateWhen = createComponent<
  BreakpointGateWhenProps,
  HTMLDivElement
>({
  displayName: "BreakpointGate.When",
  __kui: {
    role: "layout",
    groupSlot: "BreakpointGate",
    skeleton: "none",
    video: {
      id: "breakpoint-gate-when",
      safe: true,
      acceptsChildren: true,
      motionGated: false,
      controlled: ["only", "above", "below", "matches"],
    },
    editableProps: [
      { prop: "only", group: "Layout", label: "Visible only at" },
      { prop: "above", group: "Layout", label: "Visible above" },
      { prop: "below", group: "Layout", label: "Visible below" },
      { prop: "matches", group: "Layout", label: "Visible at breakpoints" },
      { prop: "children", group: "Content" },
    ],
  },
  render: (props, ref) => {
    const { only, above, below, matches, children, className, style, ...rest } =
      props;

    const conditionProps: WhenConditionProps = { only, above, below, matches };
    const generatedClassName = conditionClassName(conditionProps);

    const breakpoints = resolveBreakpointToken() ?? defaultBreakpoints;

    const css = React.useMemo(
      () =>
        rangesToMediaCSS(
          generatedClassName,
          resolveVisibleRanges(conditionProps),
          breakpoints,
        ),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [generatedClassName],
    );

    React.useEffect(() => {
      ensureRuleInserted(generatedClassName, css);
    }, [generatedClassName, css]);

    return (
      <div
        ref={composeRefs(ref)}
        className={[generatedClassName, className].filter(Boolean).join(" ")}
        style={style}
        {...rest}
      >
        <style dangerouslySetInnerHTML={{ __html: css }} />
        {children}
      </div>
    );
  },
});
