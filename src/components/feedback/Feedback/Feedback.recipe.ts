import { defineRecipe } from "@splenddev/kreativ-core";

const statusText = {
  info: "text-kui-info",
  success: "text-kui-success",
  warning: "text-kui-warning",
  error: "text-kui-destructive",
};

/**
 * Root container.
 * Status controls semantic colors; presentation controls layout.
 */
export const feedbackRecipe = defineRecipe({
  base: [
    "relative min-w-0",
    "transition-colors duration-150",
    "motion-reduce:transition-none",
  ].join(" "),

  variants: {
    status: {
      info: "border-kui-info/30 bg-kui-info/10",
      success: "border-kui-success/30 bg-kui-success/10",
      warning: "border-kui-warning/30 bg-kui-warning/10",
      error: "border-kui-destructive/30 bg-kui-destructive/10",
    },

    presentation: {
      inline: ["flex items-start gap-3", "rounded-lg border p-4"].join(" "),

      banner: ["flex w-full items-center gap-3", "border-b px-4 py-3"].join(
        " ",
      ),

      centered: [
        "mx-auto flex w-full max-w-md flex-col",
        "items-center gap-3 rounded-xl border p-8 text-center",
      ].join(" "),
    },
  },

  defaultVariants: {
    status: "info",
    presentation: "inline",
  },
});

/** Status-colored icon. */
export const feedbackIconRecipe = defineRecipe({
  base: [
    "inline-flex shrink-0 items-center justify-center",
    "[&>svg]:size-full",
    "[&>svg]:shrink-0",
  ].join(" "),

  variants: {
    status: statusText,

    presentation: {
      inline: "mt-0.5 size-5",
      banner: "size-5",
      centered: "size-12",
    },
  },

  defaultVariants: {
    status: "info",
    presentation: "inline",
  },
});

/** Content column. */
export const feedbackContentRecipe = defineRecipe({
  base: "flex min-w-0 flex-col gap-1",

  variants: {
    presentation: {
      inline: "flex-1",
      banner: "min-w-0 flex-1",
      centered: "items-center",
    },
  },

  defaultVariants: {
    presentation: "inline",
  },
});

/** Heading. */
export const feedbackTitleRecipe = defineRecipe({
  base: "text-kui-md font-semibold leading-snug text-kui-text",
});

/** Supporting description. */
export const feedbackDescriptionRecipe = defineRecipe({
  base: "text-kui-sm leading-relaxed text-kui-text-muted break-words",
});

/** Action container. */
export const feedbackActionRecipe = defineRecipe({
  base: "flex shrink-0 flex-wrap items-center gap-2",

  variants: {
    presentation: {
      inline: "self-center",
      banner: "ml-auto",
      centered: "mt-2 justify-center",
    },
  },

  defaultVariants: {
    presentation: "inline",
  },
});

/** Dismiss button. */
export const feedbackCloseRecipe = defineRecipe({
  base: [
    "inline-flex shrink-0 items-center justify-center",
    "rounded-md p-1.5",
    "text-kui-text-muted",
    "transition-colors duration-150",
    "hover:bg-kui-surface-sunken hover:text-kui-text",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-kui-brand",
    "focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "motion-reduce:transition-none",
  ].join(" "),

  variants: {
    presentation: {
      inline: "",
      banner: "",
      centered: "absolute right-3 top-3",
    },
  },

  defaultVariants: {
    presentation: "inline",
  },
});

/** Complete Feedback recipe collection. */
export const feedbackRecipes = {
  Feedback: feedbackRecipe,
  FeedbackIcon: feedbackIconRecipe,
  FeedbackContent: feedbackContentRecipe,
  FeedbackTitle: feedbackTitleRecipe,
  FeedbackDescription: feedbackDescriptionRecipe,
  FeedbackAction: feedbackActionRecipe,
  FeedbackClose: feedbackCloseRecipe,
};
