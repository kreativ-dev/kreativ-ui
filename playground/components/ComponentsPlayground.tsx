import { memo, useState, useEffect, useRef, useCallback } from "react";
import { RadioGroupPlayground as RadioDemo } from "./RadioGroupPlayground";
import {
  ComboboxDemo,
  MultiSelectDemo,
  SwitchDemo,
} from "./ControlsPlayground";
import { SelectDemo } from "./SelectPlayground";
import { TextareaPlayground } from "./TextareaPlayground";
import { InputDemo } from "./InputDemo";
import { CheckboxDemo } from "./CheckboxDemo";
import { ThemeTogglerPlayground as ThemeToggleDemo } from "./ThemeTogglerPlayground";
import { ButtonPlayground } from "./ButtonPlayground";
import { Chip } from "./shared/Chip";
import { ButtonGroupDemo } from "./ButtonGroupDemo";
import { cn } from "@/utils";
import { FlexPlayground } from "./FlexPlayground";
import { GridPlayground } from "./GridPlayground";
import { CardPlayground } from "./CardPlayground";
import { ScrollAreaPlayground } from "./ScrollareaPlayground";
import { Box } from "@/components/layout/Box/Box";
import { MarkdownEditor } from "@/components";
import { RepeaterPlayground } from "./RepeaterPlayground";
import { ToastDemo } from "./ToastDemo";
import { TooltipDemo } from "./TooltipDemo";
import { MenuDemo } from "./MenuDemo";
import { ConfirmDemo } from "./ConfirmDemo";
import { ActionGuardDemo } from "./ActionGuardDemo";
import { CarouselPlayground } from "./CarouselDemo";
import { TablePlayground } from "./TableDemo";
import { DataTablePlayground } from "./DataTablePlayground";
import { CodeBlockDemo } from "./CodeBlockDemo";
import { SyntaxHighlighterDemo } from "./SyntaxHighlighterDemo";
import { ResizableDemo } from "./ResizableDemo";
import { ShapeDemo } from "./ShapeDemo";
import { LightBoxDemo } from "./LightboxDemo";
import { GuidedTourDemo } from "./GuidedTourDemo";
import { FeedbackDemo } from "./FeedbackDemo";
import { LoaderDemo } from "./LoaderDemo";
import { AsyncViewDemo } from "./AsyncViewDemo";
import { StatDemo } from "./StatDemo";
import { SegmentedControlsDemo } from "./SegmentedControlsDemo";
import { BreakpointGateDemo } from "./BreakpointGateDemo";
import { OverflowGroupDemo } from "./OverflowGroupDemo";
import { MarqueeDemo } from "./MarqueeDemo";

const SECTIONS = [
  { key: "card", label: "Card", render: () => <CardPlayground /> },
  { key: "grid", label: "Grid", render: () => <GridPlayground /> },
  {
    key: "flex",
    label: "Flex",
    render: () => <FlexPlayground />,
  },
  {
    key: "table",
    label: "Table",
    render: () => <TablePlayground />,
  },
  {
    key: "data-table",
    label: "Data Table",
    render: () => <DataTablePlayground />,
  },
  {
    key: "theme-toggle",
    label: "Theme Toggle",
    render: () => <ThemeToggleDemo />,
  },
  { key: "button", label: "Button", render: () => <ButtonPlayground /> },
  {
    key: "segmented-controls",
    label: "Segmented Controls",
    render: () => <SegmentedControlsDemo />,
  },
  {
    key: "button-group",
    label: "Button Group",
    render: () => <ButtonGroupDemo />,
  },
  { key: "input", label: "Input", render: () => <InputDemo /> },
  { key: "textarea", label: "Textarea", render: () => <TextareaPlayground /> },
  { key: "select", label: "Select", render: () => <SelectDemo /> },
  { key: "checkbox", label: "Checkbox", render: () => <CheckboxDemo /> },
  { key: "radio", label: "Radio", render: () => <RadioDemo /> },
  { key: "switch", label: "Switch", render: () => <SwitchDemo /> },
  { key: "combobox", label: "Combobox", render: () => <ComboboxDemo /> },
  { key: "toast", label: "Toast", render: () => <ToastDemo /> },
  { key: "tooltip", label: "Tooltip", render: () => <TooltipDemo /> },
  {
    key: "breakpoing-gate",
    label: "Breakpoint Gate",
    render: () => <BreakpointGateDemo />,
  },
  {
    key: "overflow-group",
    label: "Overflow Group",
    render: () => <OverflowGroupDemo />,
  },
  { key: "menu", label: "Menu", render: () => <MenuDemo /> },
  { key: "confirm", label: "Confirm", render: () => <ConfirmDemo /> },
  {
    key: "actionGuard",
    label: "Action Guard",
    render: () => <ActionGuardDemo />,
  },
  {
    key: "scroll-area",
    label: "ScrollArea",
    render: () => <ScrollAreaPlayground />,
  },
  {
    key: "carousel",
    label: "Carousel",
    render: () => <CarouselPlayground />,
  },
  {
    key: "multiselect",
    label: "MultiSelect",
    render: () => <MultiSelectDemo />,
  },
  {
    key: "repeater",
    label: "Repeater",
    render: () => <RepeaterPlayground />,
  },
  {
    key: "code-block",
    label: "Code Block",
    render: () => <CodeBlockDemo />,
  },
  {
    key: "syntax",
    label: "Syntax Highlighter",
    render: () => <SyntaxHighlighterDemo />,
  },
  {
    key: "resizable",
    label: "Resizable",
    render: () => <ResizableDemo />,
  },
  {
    key: "shape",
    label: "Shape",
    render: () => <ShapeDemo />,
  },
  {
    key: "lightbox",
    label: "Light Box",
    render: () => <LightBoxDemo />,
  },
  {
    key: "feedback",
    label: "Feedback",
    render: () => <FeedbackDemo />,
  },
  {
    key: "loader",
    label: "Loader",
    render: () => <LoaderDemo />,
  },
  {
    key: "async-view",
    label: "Async view",
    render: () => <AsyncViewDemo />,
  },
  {
    key: "guided-tour",
    label: "Guided Tour",
    render: () => <GuidedTourDemo />,
  },
  {
    key: "stat",
    label: "Stat",
    render: () => <StatDemo />,
  },
  {
    key: "marquee",
    label: "Marquee",
    render: () => <MarqueeDemo />,
  },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export function ComponentsPlayground() {
  const [active, setActive] = useState<SectionKey>("card");
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const activeSection = SECTIONS.find((s) => s.key === active)!;

  const handleScroll = useCallback(() => {
    if (headerRef.current) {
      const rect = headerRef.current.getBoundingClientRect();
      const scrolled = rect.top <= 0;
      setIsScrolled(scrolled);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  return (
    <div className="space-y-8 text-kui-text">
      <header
        ref={headerRef}
        className={`
          sticky top-0 z-10 
          transition-colors duration-200 
          ${isScrolled ? "bg-kui-background" : "bg-transparent"}
          mb-6 pt-4 pb-2 px-4 border-b border-kui-border

        `}
      >
        <p className="mb-1 font-mono text-xs text-kui-brand">
          kui / playground
        </p>
        <h1 className="text-xl font-medium">Component Explorer</h1>

        <nav className={cn("flex flex-wrap gap-1.5 pb-4 mt-4")}>
          {SECTIONS.map((s) => (
            <Chip
              key={s.key}
              active={active === s.key}
              onClick={() => setActive(s.key)}
            >
              {s.label}
            </Chip>
          ))}
        </nav>
      </header>

      <div className="p-5">{activeSection.render()}</div>
      <Box className="p-4">
        <MarkdownEditor />
      </Box>
    </div>
  );
}

export default memo(ComponentsPlayground);
