"use client";
import {
  isValidElement,
  useCallback,
  useMemo,
  useState,
  Children,
  Fragment,
  type ReactElement,
  type ReactNode,
} from "react";
import { useTheme } from "@splenddev/kreativ-core";
import {
  createComponent,
  useValidateChildren,
} from "@splenddev/kreativ-core/utils";
import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { FeedbackContext, useFeedbackContext } from "./Feedback.context";
import { STATUS_ICONS } from "./Feedback.icons";
import type {
  FeedbackActionProps,
  FeedbackCloseProps,
  FeedbackContentProps,
  FeedbackDescriptionProps,
  FeedbackIconProps,
  FeedbackProps,
  FeedbackRootProps,
  FeedbackTitleProps,
} from "./Feedback.types";
import { isDev } from "@/utils/env";
import { X } from "lucide-react";

/**
 * Compound foundation. Owns status, presentation and dismissal state; renders the
 * container (`role="alert"` for error/warning, `role="status"` otherwise).
 *
 * Dismissal works controlled (`open` + `onOpenChange`) or uncontrolled (`defaultOpen`);
 * `onDismiss` fires in both. When closed it renders nothing.
 *
 * @example
 * <Feedback.Root status="error">
 *   <Feedback.Icon />
 *   <Feedback.Content>
 *     <Feedback.Title>Payment failed</Feedback.Title>
 *     <Feedback.Description>Your card was declined.</Feedback.Description>
 *   </Feedback.Content>
 *   <Feedback.Action><Button>Retry</Button></Feedback.Action>
 *   <Feedback.Close />
 * </Feedback.Root>
 */
const FeedbackRoot = createComponent<FeedbackRootProps, HTMLDivElement>({
  displayName: "Feedback.Root",
  __kui: {
    role: "display",
    skeleton: "preserve",
    video: { id: "feedback", safe: true },
  },
  render: (props, ref) => {
    const {
      status = "info",
      presentation = "inline",
      open: openProp,
      defaultOpen = true,
      onOpenChange,
      onDismiss,
      className,
      children,
      ...rest
    } = props;
    // useValidateChildren("Feedback", children);
    const { theme } = useTheme();
    const [inner, setInner] = useState(defaultOpen);
    const controlled = openProp !== undefined;
    const open = controlled ? openProp : inner;

    const dismiss = useCallback(() => {
      if (!controlled) setInner(false);
      onOpenChange?.(false);
      onDismiss?.();
    }, [controlled, onOpenChange, onDismiss]);
    const ctx = useMemo(
      () => ({ status, presentation, dismiss }),
      [status, presentation, dismiss],
    );

    if (!open) return null;
    return (
      <FeedbackContext.Provider value={ctx}>
        <div
          ref={ref}
          role={status === "error" || status === "warning" ? "alert" : "status"}
          data-kui-feedback=""
          data-status={status}
          data-presentation={presentation}
          className={cn(
            resolveRecipe(theme.recipes.Feedback, { status, presentation }),
            className,
          )}
          {...rest}
        >
          {children}
        </div>
      </FeedbackContext.Provider>
    );
  },
});

/** Decorative icon. Shows the status default; children replace it. Always `aria-hidden`. */
const FeedbackIcon = createComponent<FeedbackIconProps, HTMLSpanElement>({
  displayName: "Feedback.Icon",
  __kui: { groupSlot: "Feedback", skeleton: "circle" },
  render: (props, ref) => {
    const { children, className, ...rest } = props;
    const { status, presentation } = useFeedbackContext("Icon");
    const { theme } = useTheme();
    return (
      <span
        ref={ref}
        aria-hidden="true"
        data-feedback-icon=""
        className={cn(
          resolveRecipe(theme.recipes.FeedbackIcon, { status, presentation }),
          className,
        )}
        {...rest}
      >
        {children ?? STATUS_ICONS[status]}
      </span>
    );
  },
});

/** Groups Title and Description into the text column. */
const FeedbackContent = createComponent<FeedbackContentProps, HTMLDivElement>({
  displayName: "Feedback.Content",
  __kui: { groupSlot: "Feedback", skeleton: "preserve" },
  render: (props, ref) => {
    const { className, ...rest } = props;
    const { presentation } = useFeedbackContext("Content");
    const { theme } = useTheme();
    return (
      <div
        ref={ref}
        className={cn(
          resolveRecipe(theme.recipes.FeedbackContent, { presentation }),
          className,
        )}
        {...rest}
      />
    );
  },
});

/** Headline text. */
const FeedbackTitle = createComponent<FeedbackTitleProps, HTMLDivElement>({
  displayName: "Feedback.Title",
  __kui: { groupSlot: "Feedback", skeleton: "text" },
  render: (props, ref) => {
    const { className, ...rest } = props;
    useFeedbackContext("Title");
    const { theme } = useTheme();
    return (
      <div
        ref={ref}
        className={resolveRecipe(theme.recipes.FeedbackTitle, {}, className)}
        {...rest}
      />
    );
  },
});

/** Supporting text under the title. */
const FeedbackDescription = createComponent<
  FeedbackDescriptionProps,
  HTMLDivElement
>({
  displayName: "Feedback.Description",
  __kui: { groupSlot: "Feedback", skeleton: "text" },
  render: (props, ref) => {
    const { className, ...rest } = props;
    useFeedbackContext("Description");
    const { theme } = useTheme();
    return (
      <div
        ref={ref}
        className={resolveRecipe(
          theme.recipes.FeedbackDescription,
          {},
          className,
        )}
        {...rest}
      />
    );
  },
});

/** Slot for buttons/links (retry, undo, learn more). Children are freeform. */
const FeedbackAction = createComponent<FeedbackActionProps, HTMLDivElement>({
  displayName: "Feedback.Action",
  __kui: { groupSlot: "Feedback", skeleton: "rect" },
  render: (props, ref) => {
    const { className, ...rest } = props;
    const { presentation } = useFeedbackContext("Action");
    const { theme } = useTheme();
    return (
      <div
        ref={ref}
        className={cn(
          resolveRecipe(theme.recipes.FeedbackAction, { presentation }),
          className,
        )}
        {...rest}
      />
    );
  },
});

/**
 * Dismiss button. Explicit opt-in — never rendered automatically. Click calls Root's
 * dismissal (unless your own `onClick` calls `preventDefault()`). Defaults to a ✕ icon and
 * `aria-label="Dismiss"`; pass children / `aria-label` to customize.
 */
const FeedbackClose = createComponent<FeedbackCloseProps, HTMLButtonElement>({
  displayName: "Feedback.Close",
  __kui: { role: "action", groupSlot: "Feedback", skeleton: "circle" },
  render: (props, ref) => {
    const { children = <X size={18} />, className, onClick, ...rest } = props;
    const { presentation, dismiss } = useFeedbackContext("Close");
    const { theme } = useTheme();
    return (
      <button
        ref={ref}
        type="button"
        aria-label="Dismiss"
        data-feedback-close=""
        className={cn(
          resolveRecipe(theme.recipes.FeedbackClose, { presentation }),
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) dismiss();
        }}
        {...rest}
      >
        {children}
      </button>
    );
  },
});

const PART_KEYS = new Map<
  unknown,
  "Icon" | "Content" | "Title" | "Description" | "Action" | "Close"
>([
  [FeedbackIcon, "Icon"],
  [FeedbackContent, "Content"],
  [FeedbackTitle, "Title"],
  [FeedbackDescription, "Description"],
  [FeedbackAction, "Action"],
  [FeedbackClose, "Close"],
]);

/** Sorts children into known parts (by component identity) and everything else. */

function flattenFragments(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (
      isValidElement<{ children?: ReactNode }>(child) &&
      child.type === Fragment
    ) {
      return flattenFragments(child.props.children);
    }

    return [child];
  });
}

function classify(children: ReactNode) {
  const slots: Partial<
    Record<
      "Icon" | "Content" | "Title" | "Description" | "Action" | "Close",
      ReactElement
    >
  > = {};

  const rest: ReactNode[] = [];

  for (const child of flattenFragments(children)) {
    const key = isValidElement(child) ? PART_KEYS.get(child.type) : undefined;

    if (key && !slots[key]) {
      slots[key] = child as ReactElement;
    } else {
      rest.push(child);
    }
  }

  return { slots, rest };
}

/**
 * Flat API — sugar that resolves into the compound parts (Icon → Content[Title, Description]
 * → Action → Close). Compound children may be mixed in: an explicit part wins over its
 * matching flat prop (dev warning if both), flat props with no matching child still render.
 *
 * @example
 * <Feedback status="success" title="Saved" description="Changes are live." dismiss />
 * <Feedback status="error" presentation="banner" title="Offline" action={<Button>Retry</Button>} />
 */
const FeedbackFlat = createComponent<FeedbackProps, HTMLDivElement>({
  displayName: "Feedback",
  __kui: { role: "display", skeleton: "rect" },
  render: (props, ref) => {
    const {
      title,
      description,
      icon,
      action,
      dismiss,
      children,
      ...rootProps
    } = props;
    const { slots: s, rest } = classify(children);

    if (isDev()) {
      const clash = (
        set: boolean,
        explicit: unknown,
        flatProp: string,
        part: string,
      ) =>
        set &&
        explicit &&
        console.warn(
          `[Feedback] flat \`${flatProp}\` ignored: an explicit Feedback.${part} child was also provided.`,
        );
      clash(
        title != null,
        s.Title ?? s.Content,
        "title",
        s.Title ? "Title" : "Content",
      );
      clash(
        description != null,
        s.Description ?? s.Content,
        "description",
        s.Description ? "Description" : "Content",
      );
      clash(icon !== undefined, s.Icon, "icon", "Icon");
      clash(action != null, s.Action, "action", "Action");
      clash(!!dismiss, s.Close, "dismiss", "Close");
    }

    const iconEl =
      s.Icon ?? (icon === false ? null : <FeedbackIcon>{icon}</FeedbackIcon>);
    const titleEl =
      s.Title ??
      (title != null ? <FeedbackTitle>{title}</FeedbackTitle> : null);
    const descEl =
      s.Description ??
      (description != null ? (
        <FeedbackDescription>{description}</FeedbackDescription>
      ) : null);
    const contentEl =
      s.Content ??
      (titleEl || descEl ? (
        <FeedbackContent>
          {titleEl}
          {descEl}
        </FeedbackContent>
      ) : null);
    const actionEl =
      s.Action ??
      (action != null ? <FeedbackAction>{action}</FeedbackAction> : null);
    const closeEl = s.Close ?? (dismiss ? <FeedbackClose /> : null);

    return (
      <FeedbackRoot ref={ref} {...rootProps}>
        {iconEl}
        {contentEl}
        {rest}
        {actionEl}
        {closeEl}
      </FeedbackRoot>
    );
  },
});

/** Alert / banner / result in one component. Flat props, or compose `Feedback.Root` + parts. */
export const Feedback = Object.assign(FeedbackFlat, {
  Root: FeedbackRoot,
  Icon: FeedbackIcon,
  Content: FeedbackContent,
  Title: FeedbackTitle,
  Description: FeedbackDescription,
  Action: FeedbackAction,
  Close: FeedbackClose,
});
