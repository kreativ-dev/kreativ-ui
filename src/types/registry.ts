import type { Slots } from "@splenddev/kreativ-core";
import type {
  ButtonProps,
  InputProps,
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectRootProps,
  SelectTriggerProps,
  SelectValueProps,
} from "@/components";

declare module "@splenddev/kreativ-core" {
  interface ComponentPropsRegistry {
    // flat components
    Button: ButtonProps;
    Input: InputProps;

    // compound components: one props type per part
    Select: Slots<{
      Root: SelectRootProps;
      Trigger: SelectTriggerProps;
      Content: SelectContentProps;
      Item: SelectItemProps;
      Value: SelectValueProps;
      Group: SelectGroupProps;
      Label: SelectLabelProps;
    }>;
  }
}
