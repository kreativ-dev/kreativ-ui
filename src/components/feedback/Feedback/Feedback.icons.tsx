import type { ReactNode } from "react";
import { CheckCircle, Info, TriangleAlert, CircleX } from "lucide-react";

import type { FeedbackStatus } from "./Feedback.types";

/** Default icon per feedback status. Replaced by Feedback.Icon children. */
export const STATUS_ICONS: Record<FeedbackStatus, ReactNode> = {
  info: <Info />,
  success: <CheckCircle />,
  warning: <TriangleAlert />,
  error: <CircleX />,
};
