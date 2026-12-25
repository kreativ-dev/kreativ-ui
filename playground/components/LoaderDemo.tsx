"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import {
  Checkbox,
  Container,
  Flex,
  FormField,
  Input,
  Loader,
  Select,
} from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const ProfileCard = createComponent<{ children?: ReactNode }, HTMLDivElement>({
  displayName: "ProfileCard",
  __kui: { skeleton: "preserve" },
  render: (p, ref) => (
    <div
      ref={ref}
      className="flex flex-col gap-2 rounded-md border border-kui-border bg-kui-surface p-3"
    >
      {p.children}
    </div>
  ),
});

const Avatar = createComponent<{}, HTMLSpanElement>({
  displayName: "Avatar",
  __kui: { skeleton: "circle" },
  render: (_p, ref) => (
    <span
      ref={ref}
      className="inline-block size-10 rounded-full bg-kui-brand"
    />
  ),
});

const Text = createComponent<
  { children?: ReactNode; muted?: boolean },
  HTMLDivElement
>({
  displayName: "Text",
  __kui: { skeleton: "text" },
  render: (p, ref) => (
    <div
      ref={ref}
      className={
        p.muted ? "text-xs text-kui-text-muted" : "text-sm text-kui-text"
      }
    >
      {p.children}
    </div>
  ),
});

// --- Demo -------------------------------------------------------------------

const REPRESENTATIONS = [
  "skeleton",
  "spinner",
  "dots",
  "progress",
  "empty",
] as const;
const ANIMATIONS = ["pulse", "shimmer", "fade", "none"] as const;
const SHAPES = ["rect", "circle", "text", "input-shaped"] as const;
const SP_SIZES = ["sm", "md", "lg"] as const;

type DemoRepresentation = (typeof REPRESENTATIONS)[number];
type DemoAnimation = (typeof ANIMATIONS)[number];
type DemoSkShape = (typeof SHAPES)[number];
type DemoSpSize = (typeof SP_SIZES)[number];

export function LoaderDemo() {
  const [loading, setLoading] = useState(true);
  const [representation, setRepresentation] =
    useState<DemoRepresentation>("skeleton");
  const [animation, setAnimation] = useState<DemoAnimation>("pulse");
  const [label, setLabel] = useState("Loading profile");

  const [skCustom, setSkCustom] = useState(false);
  const [skShape, setSkShape] = useState<DemoSkShape>("rect");
  const [skCount, setSkCount] = useState(1);

  const [spSize, setSpSize] = useState<DemoSpSize>("md");
  const [spVariant, setSpVariant] = useState<"solid" | "subtle">("solid");

  const [dotsCount, setDotsCount] = useState(3);

  const profileChildren = (
    <ProfileCard>
      <Avatar />
      <Text>Ada Lovelace</Text>
      <Text muted>ada@example.com</Text>
    </ProfileCard>
  );

  const labelProp = label || undefined;

  const preview = (
    <Loader
      loading={loading}
      representation={representation}
      animation={animation}
    >
      {representation === "skeleton" && (
        <Loader.Item
          representation="skeleton"
          label={labelProp}
          options={skCustom ? { shape: skShape, count: skCount } : undefined}
        >
          {profileChildren}
        </Loader.Item>
      )}
      {representation === "spinner" && (
        <Loader.Item
          representation="spinner"
          label={labelProp}
          options={{ size: spSize, variant: spVariant }}
        >
          {profileChildren}
        </Loader.Item>
      )}
      {representation === "dots" && (
        <Loader.Item
          representation="dots"
          label={labelProp}
          options={{ count: dotsCount }}
        >
          {profileChildren}
        </Loader.Item>
      )}
      {representation === "progress" && (
        <Loader.Item representation="progress" label={labelProp}>
          {profileChildren}
        </Loader.Item>
      )}
      {representation === "empty" && (
        <Loader.Item representation="empty" label={labelProp}>
          {profileChildren}
        </Loader.Item>
      )}
    </Loader>
  );

  const code = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<Loader`);
    if (!loading) lines.push(`  loading={false}`);
    if (representation !== "skeleton") {
      lines.push(`  representation=${JSON.stringify(representation)}`);
    }
    if (animation !== "pulse") {
      lines.push(`  animation=${JSON.stringify(animation)}`);
    }
    lines.push(`>`);
    lines.push(`  <Loader.Item`);
    lines.push(`    representation=${JSON.stringify(representation)}`);
    if (labelProp) lines.push(`    label=${JSON.stringify(labelProp)}`);
    if (representation === "skeleton" && skCustom) {
      lines.push(
        `    options={{ shape: ${JSON.stringify(skShape)}, count: ${skCount} }}`,
      );
    } else if (representation === "spinner") {
      lines.push(
        `    options={{ size: ${JSON.stringify(spSize)}, variant: ${JSON.stringify(spVariant)} }}`,
      );
    } else if (representation === "dots") {
      lines.push(`    options={{ count: ${dotsCount} }}`);
    }
    lines.push(`  >`);
    lines.push(`    <ProfileCard>`);
    lines.push(`      <Avatar />`);
    lines.push(`      <Text>Ada Lovelace</Text>`);
    lines.push(`      <Text muted>ada@example.com</Text>`);
    lines.push(`    </ProfileCard>`);
    lines.push(`  </Loader.Item>`);
    lines.push(`</Loader>`);
    return lines.join("\n");
  }, [
    loading,
    representation,
    animation,
    label,
    skCustom,
    skShape,
    skCount,
    spSize,
    spVariant,
    dotsCount,
  ]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, ["aria-busy", "data-representation", "data-animation"]),
    [],
  );

  const controls = (
    <Container>
      <Flex direction="column" gap={12}>
        <Checkbox
          checked={loading}
          onChange={(e) => setLoading(e.target.checked)}
          label="loading"
        />
        <Select
          options={REPRESENTATIONS}
          value={representation}
          onValueChange={(value) =>
            setRepresentation(value as DemoRepresentation)
          }
          label="representation"
        />
        <Select
          options={ANIMATIONS}
          value={animation}
          onValueChange={(value) => setAnimation(value as DemoAnimation)}
          label="animation"
        />

        <FormField
          as={Input}
          label="label"
          controlProps={{
            placeholder: "Loading profile",
            value: label,
            onChange: (e) => setLabel(e.target.value),
          }}
        />

        {representation === "skeleton" && (
          <>
            <Checkbox
              checked={skCustom}
              onChange={(e) => setSkCustom(e.target.checked)}
              label="custom skeleton (override auto)"
            />

            {skCustom && (
              <>
                <Select
                  label="shape"
                  value={skShape}
                  onValueChange={(e) => setSkShape(e as DemoSkShape)}
                  options={SHAPES}
                />

                {skShape === "text" && (
                  <FormField
                    as={Input}
                    label="count"
                    controlProps={{
                      kind: "number",
                      placeholder: "1",
                      value: skCount || "",
                      onChange: (e) => setSkCount(Number(e.target.value) || 1),
                    }}
                  />
                )}
              </>
            )}
          </>
        )}

        {representation === "spinner" && (
          <>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-kui-text-muted">size</span>
              <select
                value={spSize}
                onChange={(e) => setSpSize(e.target.value as DemoSpSize)}
                className="rounded-md border border-kui-border bg-kui-surface px-2 py-1.5 text-xs text-kui-text focus:outline-none focus:ring-1 focus:ring-kui-brand"
              >
                {SP_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-kui-text-muted">variant</span>
              <select
                value={spVariant}
                onChange={(e) =>
                  setSpVariant(e.target.value as "solid" | "subtle")
                }
                className="rounded-md border border-kui-border bg-kui-surface px-2 py-1.5 text-xs text-kui-text focus:outline-none focus:ring-1 focus:ring-kui-brand"
              >
                <option value="solid">solid</option>
                <option value="subtle">subtle</option>
              </select>
            </label>
          </>
        )}

        {representation === "dots" && (
          <FormField
            as={Input}
            label="count"
            controlProps={{
              size: "sm",
              kind: "number",
              placeholder: "3",
              value: dotsCount || "",
              onChange: (e) => setDotsCount(Number(e.target.value) || 3),
            }}
          />
        )}
      </Flex>
    </Container>
  );

  return (
    <Playground
      title="Loader"
      description="A loading-state system. Loader.Item replaces its children with a placeholder while loading, and renders them untouched when loaded. In skeleton mode the placeholder is auto-generated from each child's __kui.skeleton metadata — components with 'preserve' keep their layout and recurse, 'circle'/'text'/'rect' become matching Skeleton shapes, and plain DOM becomes a bounded rect."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-kui-loader-item]"
    />
  );
}
