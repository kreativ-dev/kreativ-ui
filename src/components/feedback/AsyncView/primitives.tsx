import * as React from "react";

export interface EmptyStateProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}
export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div data-kui="empty-state">
      {title && <div data-kui="empty-state-title">{title}</div>}
      {description && (
        <div data-kui="empty-state-description">{description}</div>
      )}
      {(action || secondaryAction) && (
        <div data-kui="empty-state-actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
