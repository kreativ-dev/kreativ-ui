import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

/**
 * Semantic meaning of a Feedback. Swap for the shared status type (also used by Toast)
 * when wiring into the repo — Feedback uses its four non-neutral members.
 */
export type FeedbackStatus = "info" | "success" | "warning" | "error";

/** Layout/scale role: a compact `inline` alert, a full-width `banner`, or a page-level `centered` result. */
export type FeedbackPresentation = "inline" | "banner" | "centered";

/** Props for `Feedback.Root` (compound foundation). */
export interface FeedbackRootProps extends HTMLAttributes<HTMLDivElement> {
  /** @default "info" */
  status?: FeedbackStatus;
  /** @default "inline" */
  presentation?: FeedbackPresentation;
  /** Controlled visibility. Pair with `onOpenChange`. */
  open?: boolean;
  /** Initial visibility when uncontrolled. @default true */
  defaultOpen?: boolean;
  /** Called with `false` when the user dismisses (controlled and uncontrolled). */
  onOpenChange?: (open: boolean) => void;
  /** Called when the user dismisses, in either mode. */
  onDismiss?: () => void;
}

/**
 * Props for the flat `Feedback` API — sugar that resolves into the compound parts.
 * Explicit compound children win over the matching flat prop (dev warning when both are set).
 */
export interface FeedbackProps extends Omit<FeedbackRootProps, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** Replaces the status default icon. Pass `false` to render no icon. */
  icon?: ReactNode | false;
  /** Rendered in `Feedback.Action` (buttons, links…). */
  action?: ReactNode;
  /** Opt in to a dismiss button (`Feedback.Close`). Never rendered unless set. */
  dismiss?: boolean;
}

/** Props for `Feedback.Icon`. Children replace the status-driven default icon. */
export type FeedbackIconProps = HTMLAttributes<HTMLSpanElement>;
/** Props for `Feedback.Content`. */
export type FeedbackContentProps = HTMLAttributes<HTMLDivElement>;
/** Props for `Feedback.Title`. */
export type FeedbackTitleProps = HTMLAttributes<HTMLDivElement>;
/** Props for `Feedback.Description`. */
export type FeedbackDescriptionProps = HTMLAttributes<HTMLDivElement>;
/** Props for `Feedback.Action`. */
export type FeedbackActionProps = HTMLAttributes<HTMLDivElement>;
/** Props for `Feedback.Close`. Children replace the default ✕ icon. */
export type FeedbackCloseProps = ButtonHTMLAttributes<HTMLButtonElement>;
