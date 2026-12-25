import type { Slots } from "@splenddev/kreativ-core";
import type {
  ButtonProps,
  CheckboxProps,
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
    Checkbox: CheckboxProps;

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
