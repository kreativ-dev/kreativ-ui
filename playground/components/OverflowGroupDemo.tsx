"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";

import { Button, Select } from "@/components";
import {
  Checkbox,
  Container,
  FormField,
  OverflowGroup,
  Menu,
} from "@/components";

import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";
import { SpacingToken } from "@/theme/spacing";

interface ToolbarAction {
  key: string;
  label: string;
  priority: number;
}

const DEFAULT_ACTIONS: ToolbarAction[] = [
  { key: "save", label: "Save", priority: 100 },
  { key: "undo", label: "Undo", priority: 80 },
  { key: "redo", label: "Redo", priority: 70 },
  { key: "duplicate", label: "Duplicate", priority: 60 },
  { key: "export", label: "Export", priority: 40 },
  { key: "settings", label: "Settings", priority: 20 },
];

export function OverflowGroupDemo() {
  const [frameWidth, setFrameWidth] = useState(560);
  const [gap, setGap] = useState<SpacingToken>("sm");
  const [priorityMode, setPriorityMode] = useState(true);

  const dragStateRef = useRef<{ startX: number; startWidth: number } | null>(
    null,
  );

  const onDragStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      dragStateRef.current = { startX: e.clientX, startWidth: frameWidth };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [frameWidth],
  );

  const onDragMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const delta = e.clientX - dragStateRef.current.startX;
    const next = Math.min(
      900,
      Math.max(120, dragStateRef.current.startWidth + delta),
    );
    setFrameWidth(next);
  }, []);

  const onDragEnd = useCallback(() => {
    dragStateRef.current = null;
  }, []);

  const code = useMemo(() => {
    const lines = [
      `<OverflowGroup.Root orientation="horizontal" gap="${gap}">`,
      ...DEFAULT_ACTIONS.map((a) =>
        priorityMode
          ? `  <OverflowGroup.Item priority={${a.priority}}><Button variant="ghost">${a.label}</Button></OverflowGroup.Item>`
          : `  <OverflowGroup.Item><Button variant="ghost">${a.label}</Button></OverflowGroup.Item>`,
      ),
      "",
      "  <OverflowGroup.Overflow>",
      "    <Menu.Root>",
      "      <Menu.Trigger asChild>",
      "        <OverflowGroup.Trigger asChild>",
      '          <IconButton aria-label="More actions">⋯</IconButton>',
      "        </OverflowGroup.Trigger>",
      "      </Menu.Trigger>",
      "      <Menu.Content>",
      "        <OverflowGroup.Content />",
      "      </Menu.Content>",
      "    </Menu.Root>",
      "  </OverflowGroup.Overflow>",
      "</OverflowGroup.Root>",
    ];
    return lines.join("\n");
  }, [gap, priorityMode]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) => getAttrs(el, ["hidden", "aria-hidden"]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Layout</p>

          <FormField label="Gap">
            <FormField.Control>
              <Select
                value={gap}
                onValueChange={(value) => setGap(value as SpacingToken)}
                options={["xs", "sm", "md", "lg"]}
              />
            </FormField.Control>
          </FormField>

          <Checkbox
            size="xs"
            checked={priorityMode}
            onChange={(e) => setPriorityMode(e.target.checked)}
            label="Use priority (Settings/Export hide first)"
          />
        </section>

        <section className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Preview frame</p>
          <p className="text-xs text-kui-text-muted">
            Drag the preview's right edge to shrink the toolbar. Items hide into
            the overflow menu in priority order — Settings first, Save last —
            once there isn't enough room.
          </p>
          <p className="font-mono text-xs text-kui-brand">{frameWidth}px</p>
        </section>
      </div>
    </Container>
  );

  const preview = (
    <div className="flex justify-center">
      <div
        style={{ width: frameWidth }}
        className="relative rounded-lg border border-dashed border-kui-border bg-kui-surface-sunken p-3 transition-[width] duration-75"
      >
        <OverflowGroup.Root orientation="horizontal" gap={gap}>
          {DEFAULT_ACTIONS.map((a) => (
            <OverflowGroup.Item
              key={a.key}
              itemKey={a.key}
              priority={priorityMode ? a.priority : undefined}
              label={a.label}
            >
              <Button variant="ghost" size="sm">
                {a.label}
              </Button>
            </OverflowGroup.Item>
          ))}

          <OverflowGroup.Overflow>
            <Menu.Root>
              <Menu.Trigger asChild>
                <OverflowGroup.Trigger asChild>
                  <Button
                    aria-label="More actions"
                    variant="outline"
                    size="sm"
                    iconOnly
                  >
                    <MoreHorizontal size={16} />
                  </Button>
                </OverflowGroup.Trigger>
              </Menu.Trigger>
              <Menu.Content>
                <OverflowGroup.Content>
                  {(hidden) =>
                    hidden.map((item) => (
                      <Menu.Item key={item.key}>{item.label}</Menu.Item>
                    ))
                  }
                </OverflowGroup.Content>
              </Menu.Content>
            </Menu.Root>
          </OverflowGroup.Overflow>
        </OverflowGroup.Root>

        <div
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          className="absolute -right-1.5 top-1/2 h-10 w-3 -translate-y-1/2 cursor-ew-resize rounded-full bg-kui-border"
          aria-hidden
        />
      </div>
    </div>
  );

  return (
    <Playground
      title="OverflowGroup"
      description="A layout primitive that hides low-priority items into an overflow menu as available space shrinks. Pure measurement/layout — compose with Menu for keyboard-navigable overflow. Drag the preview frame to see items collapse."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="button[aria-label='More actions']"
    />
  );
}
