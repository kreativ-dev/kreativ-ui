"use client";

import { useMemo, useState } from "react";
import { Playground } from "./shared/Playground";
import { Flex, Table } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { SegmentedControl } from "./shared/SegmentedControl";
import { Chip } from "./shared/Chip";

type Responsive = "scroll" | "stack" | "none";
type Variant = "plain" | "stripe" | "border";
type Color = "none" | "brand" | "success" | "warning" | "error" | "info";
type MaxHeight = "none" | "140" | "220";
type Overscroll = "auto" | "contain" | "none";

const RESPONSIVE_OPTIONS: Responsive[] = ["scroll", "stack", "none"];
const VARIANT_OPTIONS: Variant[] = ["plain", "stripe", "border"];
const COLOR_OPTIONS: Color[] = [
  "none",
  "brand",
  "success",
  "warning",
  "error",
  "info",
];
const MAX_HEIGHT_OPTIONS: MaxHeight[] = ["none", "140", "220"];
const OVERSCROLL_OPTIONS: Overscroll[] = ["auto", "contain", "none"];

// grid-template-areas string for stack mode; area names match the cells below
const STACK_AREAS = '"name status" "email role"';

const ROWS = [
  {
    name: "Ada Lovelace",
    email: "ada@kreativ.dev",
    role: "Founder",
    status: "Active",
  },
  {
    name: "Grace Hopper",
    email: "grace@kreativ.dev",
    role: "Engineer",
    status: "Active",
  },
  {
    name: "Alan Turing",
    email: "alan@kreativ.dev",
    role: "Research",
    status: "Away",
  },
  {
    name: "Katherine Johnson",
    email: "kj@kreativ.dev",
    role: "Data",
    status: "Active",
  },
  {
    name: "Margaret Hamilton",
    email: "mh@kreativ.dev",
    role: "Engineering",
    status: "Active",
  },
  {
    name: "Barbara Liskov",
    email: "bl@kreativ.dev",
    role: "Architecture",
    status: "Away",
  },
  {
    name: "Donald Knuth",
    email: "dk@kreativ.dev",
    role: "Research",
    status: "Active",
  },
  {
    name: "Radia Perlman",
    email: "rp@kreativ.dev",
    role: "Networking",
    status: "Active",
  },
];

const BASE_ATTRS_TO_EXCLUDE = [
  "id",
  "aria-invalid",
  "aria-describedby",
  "disabled",
];

export function TablePlayground() {
  const [responsive, setResponsive] = useState<Responsive>("scroll");
  const [variant, setVariant] = useState<Variant>("plain");
  const [color, setColor] = useState<Color>("none");
  const [showColumnBorder, setShowColumnBorder] = useState(false);
  const [stickyHeader, setStickyHeader] = useState(false);
  const [stickyFirstColumn, setStickyFirstColumn] = useState(false);
  const [isOverscroll, setIsOverscroll] = useState(false);
  const [stickyLastColumn, setStickyLastColumn] = useState(false);
  const [maxHeight, setMaxHeight] = useState<MaxHeight>("140");
  const [overscroll, setOverscroll] = useState<Overscroll>("none");
  const [useStackAreas, setUseStackAreas] = useState(false);

  const isScroll = responsive === "scroll";
  const isStack = responsive === "stack";

  const maxHeightValue =
    isScroll && maxHeight !== "none" ? Number(maxHeight) : undefined;
  const overscrollValue = isScroll && isOverscroll ? overscroll : undefined;
  const stackAreas = isStack && useStackAreas ? STACK_AREAS : undefined;

  // `color` is typed `never` on variant="plain", so build the union explicitly
  const colorProps =
    variant === "plain"
      ? { variant }
      : { variant, color: color === "none" ? undefined : color };

  const code = useMemo(() => {
    const rootProps = [
      variant !== "plain" ? `  variant="${variant}"` : null,
      variant !== "plain" && color !== "none" ? `  color="${color}"` : null,
      `  responsive="${responsive}"`,
      showColumnBorder ? "  showColumnBorder" : null,
      maxHeightValue !== undefined ? `  maxHeight={${maxHeightValue}}` : null,
      overscrollValue ? `  overscrollBehavior="${overscrollValue}"` : null,
    ].filter(Boolean);

    const headerOpen = stickyHeader
      ? "  <Table.Header sticky>"
      : "  <Table.Header>";

    const headerCell = (label: string, sticky?: "start" | "end") =>
      `      <Table.HeaderCell stackLabel="${label}"${
        sticky ? ` sticky="${sticky}"` : ""
      }>${label}</Table.HeaderCell>`;

    const bodyCell = (
      area: string,
      value: string,
      sticky?: "start" | "end",
    ) => {
      const attrs = [
        sticky ? `sticky="${sticky}"` : null,
        stackAreas ? `stack={{ area: "${area}" }}` : null,
      ].filter(Boolean);

      return `      <Table.Cell${attrs.length ? " " + attrs.join(" ") : ""}>${value}</Table.Cell>`;
    };

    const first = stickyFirstColumn ? "start" : undefined;
    const last = stickyLastColumn ? "end" : undefined;

    const rowLines = ROWS.map((r) =>
      [
        "    <Table.Row>",
        bodyCell("name", r.name, first),
        bodyCell("email", r.email),
        bodyCell("role", r.role),
        bodyCell("status", r.status, last),
        "    </Table.Row>",
      ].join("\n"),
    );

    const bodyOpen = stackAreas
      ? `  <Table.Body stackAreas='${stackAreas}'>`
      : "  <Table.Body>";

    return [
      "<Table.Root",
      ...rootProps,
      ">",
      headerOpen,
      "    <Table.Row>",
      headerCell("Name", first),
      headerCell("Email"),
      headerCell("Role"),
      headerCell("Status", last),
      "    </Table.Row>",
      "  </Table.Header>",
      bodyOpen,
      ...rowLines,
      "  </Table.Body>",
      "</Table.Root>",
    ].join("\n");
  }, [
    variant,
    color,
    responsive,
    showColumnBorder,
    stickyHeader,
    stickyFirstColumn,
    stickyLastColumn,
    maxHeightValue,
    overscrollValue,
    stackAreas,
  ]);

  return (
    <Playground
      title="Table"
      description="Composable table with a sticky header/column, optional column borders, and a responsive stack mode that turns each row into a label/value card."
      attributeSelector="th, [role='cell']"
      getAttributes={(el) =>
        getAttrs(
          el,
          ["data-sticky", "data-corner", "scope"],
          BASE_ATTRS_TO_EXCLUDE,
        )
      }
      code={code}
      controls={
        <div className="grid gap-4 text-sm">
          <SegmentedControl
            label="responsive"
            value={responsive}
            options={RESPONSIVE_OPTIONS}
            onChange={setResponsive}
          />
          <SegmentedControl
            label="variant"
            value={variant}
            options={VARIANT_OPTIONS}
            onChange={setVariant}
          />
          {variant !== "plain" && (
            <SegmentedControl
              label="color"
              value={color}
              options={COLOR_OPTIONS}
              onChange={setColor}
            />
          )}
          {isScroll && (
            <>
              <SegmentedControl
                label="maxHeight"
                value={maxHeight}
                options={MAX_HEIGHT_OPTIONS}
                onChange={setMaxHeight}
              />

              <Flex wrap="wrap" gap="sm" direction="column">
                <Chip
                  active={isOverscroll}
                  onClick={() => setIsOverscroll(!isOverscroll)}
                >
                  overscroll
                </Chip>
                {isOverscroll && (
                  <SegmentedControl
                    label="overscrollBehavior"
                    value={overscroll}
                    options={OVERSCROLL_OPTIONS}
                    onChange={setOverscroll}
                  />
                )}
              </Flex>
            </>
          )}
          <div>
            <p className="mb-2 font-mono text-[11px] text-kui-text-muted">
              features
            </p>
            <Flex wrap="wrap" gap="sm">
              <Chip
                active={showColumnBorder}
                onClick={() => setShowColumnBorder(!showColumnBorder)}
              >
                showColumnBorder
              </Chip>
              <Chip
                active={stickyHeader}
                onClick={() => setStickyHeader(!stickyHeader)}
              >
                sticky header
              </Chip>
              <Chip
                active={stickyFirstColumn}
                onClick={() => setStickyFirstColumn(!stickyFirstColumn)}
              >
                sticky first column
              </Chip>
              <Chip
                active={stickyLastColumn}
                onClick={() => setStickyLastColumn(!stickyLastColumn)}
              >
                sticky last column
              </Chip>
              {isStack && (
                <Chip
                  active={useStackAreas}
                  onClick={() => setUseStackAreas(!useStackAreas)}
                >
                  stackAreas
                </Chip>
              )}
            </Flex>
          </div>
        </div>
      }
      preview={
        <Table.Root
          {...colorProps}
          responsive={responsive}
          showColumnBorder={showColumnBorder}
          className="w-full"
          maxHeight={maxHeightValue}
          // overscrollBehavior={overscrollValue}
        >
          <Table.Header sticky={stickyHeader}>
            <Table.Row>
              <Table.HeaderCell
                stackLabel="Name"
                sticky={stickyFirstColumn ? "start" : undefined}
              >
                Name
              </Table.HeaderCell>
              <Table.HeaderCell stackLabel="Email">Email</Table.HeaderCell>
              <Table.HeaderCell stackLabel="Role">Role</Table.HeaderCell>
              <Table.HeaderCell
                stackLabel="Status"
                sticky={stickyLastColumn ? "end" : undefined}
              >
                Status
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body stackAreas={stackAreas}>
            {ROWS.map((r) => (
              <Table.Row key={r.email}>
                <Table.Cell
                  sticky={stickyFirstColumn ? "start" : undefined}
                  stack={stackAreas ? { area: "name" } : undefined}
                  className="whitespace-nowrap"
                >
                  {r.name}
                </Table.Cell>
                <Table.Cell stack={stackAreas ? { area: "email" } : undefined}>
                  {r.email}
                </Table.Cell>
                <Table.Cell stack={stackAreas ? { area: "role" } : undefined}>
                  {r.role}
                </Table.Cell>
                <Table.Cell
                  sticky={stickyLastColumn ? "end" : undefined}
                  stack={stackAreas ? { area: "status" } : undefined}
                >
                  {r.status}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      }
    />
  );
}
