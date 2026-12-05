import { createComponent } from "@splenddev/kreativ-core";
import * as React from "react";

export type InputGroupSeparatorProps = React.HTMLAttributes<HTMLSpanElement>;

export const InputGroupSeparator = createComponent<
  InputGroupSeparatorProps,
  HTMLSpanElement
>({
  __kui: { groupSlot: "InputGroup" },
  displayName: "InputGroup.Separator",
  render: (props, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      data-input-group-separator=""
      {...props}
    />
  ),
});
