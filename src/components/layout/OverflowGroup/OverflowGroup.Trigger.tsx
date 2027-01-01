"use client";

import * as React from "react";
import { createComponent, composeRefs } from "@splenddev/kreativ-core";
import { renderAsChild } from "@/components/internal/asChild";
import { useOverflowGroupContext } from "./OverflowGroup.context";

export interface OverflowGroupTriggerProps {
  /**
   * When true, clones the single child instead of rendering its own DOM
   * node — the standard asChild contract (Tooltip.Trigger/Form.SubmitButton
   * precedent). This is what lets `<OverflowGroup.Trigger>` wrap something
   * like `<Menu.Trigger asChild><IconButton/></Menu.Trigger>` with no extra
   * wrapper div between OverflowGroup's own hidden/measured boundary and
   * the real interactive element Menu.Trigger needs a ref to.
   */
  asChild?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const OverflowGroupTrigger = createComponent<
  OverflowGroupTriggerProps,
  HTMLElement
>({
  displayName: "OverflowGroup.Trigger",
  __kui: {
    role: "layout",
    groupSlot: "OverflowGroup",
    skeleton: "none",
    editableProps: [{ prop: "children", group: "Content" }],
  },
  render: (props, ref) => {
    const { asChild, children, className, style, ...rest } = props;
    const ctx = useOverflowGroupContext("Trigger");

    const nodeRef = React.useRef<HTMLElement | null>(null);

    React.useLayoutEffect(() => {
      ctx.registerTrigger(nodeRef.current);
      return () => ctx.registerTrigger(null);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { overflowing } = ctx.fitResult;
    const isHidden = !overflowing;

    React.useEffect(() => {
      const node = nodeRef.current;
      if (node) node.hidden = isHidden;
    }, [isHidden]);

    const injectedProps = {
      ref: composeRefs(ref, nodeRef),
      className,
      style,
      ...rest,
    };

    if (asChild) {
      return renderAsChild(children, injectedProps);
    }

    return <div {...injectedProps}>{children}</div>;
  },
});
