"use client";

import { useMemo, useState } from "react";
import { Playground } from "./shared/Playground";
import { DataTable, Flex } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { SegmentedControl } from "./shared/SegmentedControl";
import { Chip } from "./shared/Chip";
import type { DataTableColumn } from "@/components";

type Employee = {
  id: number;
  name: string;
  email: string;
  role: "Engineer" | "Designer" | "Manager" | "Analyst";
  department: string;
  salary: number;
  status: "Active" | "Away" | "On leave";
};

type Responsive = "scroll" | "stack";
type Variant = "plain" | "stripe" | "border";

const RESPONSIVE_OPTIONS: Responsive[] = ["scroll", "stack"];
const VARIANT_OPTIONS: Variant[] = ["plain", "stripe", "border"];

const EMPLOYEES: Employee[] = [
  {
    id: 1,
    name: "Ada Lovelace",
    email: "ada@kreativ.dev",
    role: "Manager",
    department: "R&D",
    salary: 145000,
    status: "Active",
  },
  {
    id: 2,
    name: "Grace Hopper",
    email: "grace@kreativ.dev",
    role: "Engineer",
    department: "Engineering",
    salary: 132000,
    status: "Active",
  },
  {
    id: 3,
    name: "Alan Turing",
    email: "alan@kreativ.dev",
    role: "Analyst",
    department: "Research",
    salary: 128000,
    status: "Away",
  },
  {
    id: 4,
    name: "Katherine Johnson",
    email: "kj@kreativ.dev",
    role: "Analyst",
    department: "Data",
    salary: 118000,
    status: "Active",
  },
  {
    id: 5,
    name: "Margaret Hamilton",
    email: "mh@kreativ.dev",
    role: "Engineer",
    department: "Engineering",
    salary: 156000,
    status: "Active",
  },
  {
    id: 6,
    name: "Barbara Liskov",
    email: "bl@kreativ.dev",
    role: "Designer",
    department: "Product",
    salary: 124000,
    status: "On leave",
  },
  {
    id: 7,
    name: "Donald Knuth",
    email: "dk@kreativ.dev",
    role: "Manager",
    department: "R&D",
    salary: 162000,
    status: "Active",
  },
  {
    id: 8,
    name: "Radia Perlman",
    email: "rp@kreativ.dev",
    role: "Engineer",
    department: "Networking",
    salary: 138000,
    status: "Away",
  },
];

const ROLE_OPTIONS = [
  { label: "Engineer", value: "Engineer" },
  { label: "Designer", value: "Designer" },
  { label: "Manager", value: "Manager" },
  { label: "Analyst", value: "Analyst" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Away", value: "Away" },
  { label: "On leave", value: "On leave" },
];

const BASE_ATTRS_TO_EXCLUDE = [
  "id",
  "aria-invalid",
  "aria-describedby",
  "disabled",
];

export function DataTablePlayground() {
  const [responsive, setResponsive] = useState<Responsive>("scroll");
  const [variant, setVariant] = useState<Variant>("stripe");
  const [selectable, setSelectable] = useState(true);
  const [showColumnBorder, setShowColumnBorder] = useState(false);
  const [stickyFirst, setStickyFirst] = useState(false);

  const columns = useMemo<DataTableColumn<Employee>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        accessorKey: "name",
        sortable: true,
        stackLabel: "Name",
        sticky: stickyFirst ? "start" : undefined,
      },
      {
        id: "email",
        header: "Email",
        accessorKey: "email",
        stackLabel: "Email",
      },
      {
        id: "role",
        header: "Role",
        accessorKey: "role",
        stackLabel: "Role",
        filter: { type: "select", options: ROLE_OPTIONS },
      },
      {
        id: "department",
        header: "Department",
        accessorKey: "department",
        sortable: true,
        stackLabel: "Department",
      },
      {
        id: "salary",
        header: "Salary",
        accessorKey: "salary",
        sortable: true,
        stackLabel: "Salary",
        cell: (row) => `$${row.salary.toLocaleString()}`,
      },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        stackLabel: "Status",
        filter: { type: "select", options: STATUS_OPTIONS },
      },
    ],
    [stickyFirst],
  );

  const code = useMemo(() => {
    return [
      "const columns = [",
      '  { id: "name", header: "Name", accessorKey: "name", sortable: true },',
      '  { id: "email", header: "Email", accessorKey: "email" },',
      '  { id: "role", header: "Role", accessorKey: "role",',
      '    filter: { type: "select", options: roleOptions } },',
      '  { id: "department", header: "Department", accessorKey: "department", sortable: true },',
      '  { id: "salary", header: "Salary", accessorKey: "salary", sortable: true,',
      "    cell: (row) => `$${row.salary.toLocaleString()}` },",
      '  { id: "status", header: "Status", accessorKey: "status",',
      '    filter: { type: "select", options: statusOptions } },',
      "];",
      "",
      "<DataTable.Root",
      "  data={employees}",
      "  columns={columns}",
      "  getRowId={(row) => String(row.id)}",
      responsive !== "scroll" ? `  responsive="${responsive}"` : null,
      variant !== "plain" ? `  variant="${variant}"` : null,
      variant !== "plain" ? '  color="brand"' : null,
      selectable ? "  selectable" : null,
      showColumnBorder ? "  showColumnBorder" : null,
      '  aria-label="Employees"',
      ">",
      "  <DataTable.Toolbar>",
      '    <DataTable.Search placeholder="Search employees…" />',
      '    <DataTable.Filter column="role" />',
      '    <DataTable.Filter column="status" />',
      "  </DataTable.Toolbar>",
      "  <DataTable.Table />",
      "</DataTable.Root>",
    ]
      .filter((line) => line !== null)
      .join("\n");
  }, [responsive, variant, selectable, showColumnBorder]);

  const rootProps =
    variant === "plain"
      ? ({ variant: "plain" } as const)
      : ({ variant, color: "brand" } as const);

  return (
    <Playground
      title="DataTable"
      description="Headless row pipeline (search → filter → sort) composed on top of Table. Per-column filters, sortable headers, built-in row selection, and full Table layout — including stack mode."
      attributeSelector="input[type='search']"
      getAttributes={(el) =>
        getAttrs(el, ["type", "placeholder"], BASE_ATTRS_TO_EXCLUDE)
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

          <div>
            <p className="mb-2 font-mono text-[11px] text-kui-text-muted">
              features
            </p>
            <Flex wrap="wrap" gap="sm">
              <Chip
                active={selectable}
                onClick={() => setSelectable(!selectable)}
              >
                selectable
              </Chip>
              <Chip
                active={showColumnBorder}
                onClick={() => setShowColumnBorder(!showColumnBorder)}
              >
                showColumnBorder
              </Chip>
              <Chip
                active={stickyFirst}
                onClick={() => setStickyFirst(!stickyFirst)}
              >
                sticky first column
              </Chip>
            </Flex>
          </div>
        </div>
      }
      preview={
        <DataTable.Root
          {...rootProps}
          data={EMPLOYEES}
          columns={columns}
          getRowId={(row) => String(row.id)}
          responsive={responsive}
          selectable={selectable}
          showColumnBorder={showColumnBorder}
          aria-label="Employees"
          className="w-full"
        >
          <DataTable.Toolbar className="mb-3 flex-wrap">
            <DataTable.Search
              placeholder="Search employees…"
              className="min-w-0"
            />
            <DataTable.Filter column="role" />
            <DataTable.Filter column="status" />
          </DataTable.Toolbar>

          <DataTable.Table />
        </DataTable.Root>
      }
    />
  );
}
