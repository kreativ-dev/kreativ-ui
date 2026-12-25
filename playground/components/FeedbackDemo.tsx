"use client";

import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/action";
import {
  Checkbox,
  Container,
  Feedback,
  FormField,
  Input,
  Select,
} from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const STATUSES = ["info", "success", "warning", "error"] as const;
const PRESENTATIONS = ["inline", "banner", "centered"] as const;

type DemoStatus = (typeof STATUSES)[number];
type DemoPresentation = (typeof PRESENTATIONS)[number];

export function FeedbackDemo() {
  const [status, setStatus] = useState<DemoStatus>("info");
  const [presentation, setPresentation] = useState<DemoPresentation>("inline");
  const [title, setTitle] = useState("Update available");
  const [description, setDescription] = useState(
    "A new version is ready to install.",
  );
  const [dismiss, setDismiss] = useState(true);
  const [showAction, setShowAction] = useState(true);
  const [showIcon, setShowIcon] = useState(true);
  const [open, setOpen] = useState(true);
  const [lastEvent, setLastEvent] = useState("—");

  const code = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<Feedback`);
    if (status !== "info") lines.push(`  status=${JSON.stringify(status)}`);
    if (presentation !== "inline") {
      lines.push(`  presentation=${JSON.stringify(presentation)}`);
    }
    if (title) lines.push(`  title=${JSON.stringify(title)}`);
    if (description) lines.push(`  description=${JSON.stringify(description)}`);
    if (!showIcon) lines.push(`  icon={false}`);
    if (dismiss) lines.push(`  dismiss`);
    if (showAction) {
      lines.push(`  action={<Button size="sm">Install</Button>}`);
    }
    lines.push(`  open={open}`);
    lines.push(`  onOpenChange={setOpen}`);
    lines.push(`/>`);
    return lines.join("\n");
  }, [status, presentation, title, description, showIcon, dismiss, showAction]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, ["data-status", "data-presentation", "role"]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <Select
          value={status}
          onValueChange={(value) => setStatus(value as DemoStatus)}
          size={"sm"}
          options={STATUSES.map((s) => ({ label: s, value: s }))}
          label="status"
        />
        <Select
          value={presentation}
          onValueChange={(value) => setPresentation(value as DemoPresentation)}
          size={"sm"}
          options={PRESENTATIONS.map((s) => ({ label: s, value: s }))}
          label="presentation"
        />

        <FormField
          as={Input}
          label="title"
          controlProps={{
            size: "sm",
            placeholder: "Update available",
            value: title,
            onChange: (e) => setTitle(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="description"
          controlProps={{
            size: "sm",
            placeholder: "A new version is ready to install.",
            value: description,
            onChange: (e) => setDescription(e.target.value),
          }}
        />

        <Checkbox
          label="show icon"
          checked={showIcon}
          onChange={(e) => setShowIcon(e.target.checked)}
          size="xs"
        />
        <Checkbox
          label="dismiss button"
          checked={dismiss}
          onChange={(e) => setDismiss(e.target.checked)}
          size="xs"
        />
        <Checkbox
          label="show action"
          checked={showAction}
          onChange={(e) => setShowAction(e.target.checked)}
          size="xs"
        />
      </div>
    </Container>
  );

  const preview = (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-kui-text-muted">event</span>
        <span
          className="max-w-56 truncate font-mono text-[11px] text-kui-brand"
          title={lastEvent}
        >
          {lastEvent}
        </span>
      </div>

      {open ? (
        <Feedback
          status={status}
          presentation={presentation}
          title={title || undefined}
          description={description || undefined}
          icon={showIcon ? undefined : false}
          dismiss={dismiss}
          action={
            showAction ? (
              <Button size="sm" type="button">
                Install
              </Button>
            ) : undefined
          }
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            setLastEvent(`onOpenChange(${next})`);
          }}
          onDismiss={() =>
            setLastEvent((prev) =>
              prev === "—" ? "onDismiss" : `${prev} · onDismiss`,
            )
          }
        />
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-md border border-dashed border-kui-border px-3 py-4 text-xs text-kui-text-muted">
          <span>Feedback dismissed.</span>
          <Button size="sm" type="button" onClick={() => setOpen(true)}>
            Show again
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <Playground
      title="Feedback"
      description="Alert, banner or centered result in one component. Flat props resolve into the compound parts (Icon → Content[Title, Description] → Action → Close); explicit children win over matching flat props."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-kui-feedback]"
    />
  );
}
