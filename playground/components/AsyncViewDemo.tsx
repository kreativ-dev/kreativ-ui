"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { Button } from "@/components/action";
import {
  AsyncView,
  Checkbox,
  Container,
  Feedback,
  FormField,
  Input,
  Select,
} from "@/components";
import type { ErrorBehavior, RefetchBehavior } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";
import { useAsyncView } from "@/hooks";

const REFETCH_BEHAVIORS = [
  { label: "keep-content", value: "keep-content" },
  { label: "show-loading", value: "show-loading" },
] as const;

const ERROR_BEHAVIORS = [
  { label: "replace-content", value: "replace-content" },
  { label: "keep-content", value: "keep-content" },
] as const;

type Profile = { name: string; email: string; role: string; team: string };

const DEMO_PROFILE: Profile = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  role: "Engineer",
  team: "Platform",
};

/**
 * Demo content with `__kui.skeleton` metadata so the default loading slot's
 * `generateSkeleton` has something meaningful to walk. `"preserve"` keeps
 * this wrapper and recurses; its plain DOM children each become rects.
 */
const ProfileCard = createComponent<{ profile: Profile }, HTMLDivElement>({
  displayName: "ProfileCard",
  __kui: { skeleton: "preserve" },
  render: ({ profile }, ref) => (
    <div
      ref={ref}
      className="flex flex-col gap-3 rounded-md border border-kui-border bg-kui-surface p-4"
    >
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-full bg-kui-brand" />
        <div>
          <div className="text-sm font-medium text-kui-text">
            {profile.name}
          </div>
          <div className="text-xs text-kui-text-muted">{profile.email}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <div className="text-kui-text-muted">Role</div>
          <div className="text-kui-text">{profile.role}</div>
        </div>
        <div>
          <div className="text-kui-text-muted">Team</div>
          <div className="text-kui-text">{profile.team}</div>
        </div>
      </div>
    </div>
  ),
});

/** Simulates a flaky network call: resolves after `delayMs`, or rejects if `shouldFail` is set at call time. */
function simulateFetch(
  shouldFail: () => boolean,
  errorMsg: string,
  delayMs = 800,
): Promise<Profile> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFail()) reject(new Error(errorMsg));
      else resolve(DEMO_PROFILE);
    }, delayMs);
  });
}

export function AsyncViewDemo() {
  const { status, data, error, run } = useAsyncView<Profile>();

  const [isEmpty, setIsEmpty] = useState(false);
  const [refetchBehavior, setRefetchBehavior] =
    useState<RefetchBehavior>("keep-content");
  const [errorBehavior, setErrorBehavior] =
    useState<ErrorBehavior>("replace-content");
  const [errorMsg, setErrorMsg] = useState("Network timeout");
  const [useCustomSlots, setUseCustomSlots] = useState(false);

  const forceFailRef = useRef(false);

  const load = useCallback(
    (forceFail: boolean) => {
      forceFailRef.current = forceFail;
      run(() => simulateFetch(() => forceFailRef.current, errorMsg));
    },
    [run, errorMsg],
  );

  const preview = (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          type="button"
          onClick={() => load(false)}
          disabled={status === "loading" || status === "refetching"}
        >
          {status === "success" ? "Refetch" : "Load"}
        </Button>
        <Button
          size="sm"
          type="button"
          onClick={() => load(true)}
          disabled={status === "loading" || status === "refetching"}
        >
          Load (will fail)
        </Button>
      </div>

      <AsyncView
        status={status}
        error={error}
        isEmpty={status === "success" && isEmpty}
        onRetry={() => load(false)}
        refetchBehavior={refetchBehavior}
        errorBehavior={errorBehavior}
      >
        {useCustomSlots ? (
          <>
            <AsyncView.Loading>
              <div className="flex items-center gap-2 text-xs text-kui-text-muted">
                <div className="size-3 animate-spin rounded-full border-2 border-kui-brand border-r-transparent" />
                <span>Custom loading…</span>
              </div>
            </AsyncView.Loading>
            <AsyncView.Refetching>
              <div className="text-xs text-kui-text-muted">
                Refreshing in the background…
              </div>
            </AsyncView.Refetching>
            <AsyncView.Empty>
              <div className="text-center text-sm text-kui-text-muted">
                Nothing here yet.
              </div>
            </AsyncView.Empty>
            <AsyncView.Error>
              {(err, retry, hadContent) => (
                <div className="flex flex-col gap-2 rounded-md border border-kui-destructive/30 bg-kui-destructive/5 p-3 text-xs">
                  <Feedback.Title>
                    {hadContent ? "Couldn't refresh" : "Something went wrong"}
                  </Feedback.Title>
                  <Feedback.Description>
                    {err instanceof Error ? err.message : String(err)}
                  </Feedback.Description>
                  {retry && (
                    <div>
                      <AsyncView.ReloadButton>Try again</AsyncView.ReloadButton>
                    </div>
                  )}
                </div>
              )}
            </AsyncView.Error>
            <AsyncView.Content>
              <ProfileCard profile={data ?? DEMO_PROFILE} />
            </AsyncView.Content>
          </>
        ) : (
          <ProfileCard profile={data ?? DEMO_PROFILE} />
        )}
      </AsyncView>
    </div>
  );

  const code = useMemo(() => {
    const lines: string[] = [];
    lines.push(`const { status, data, error, run } = useAsyncView<Profile>();`);
    lines.push(``);
    lines.push(`<AsyncView`);
    lines.push(`  status={status}`);
    lines.push(`  error={error}`);
    if (isEmpty) lines.push(`  isEmpty`);
    lines.push(`  onRetry={() => run(fetchProfile)}`);
    if (refetchBehavior !== "keep-content") {
      lines.push(`  refetchBehavior="${refetchBehavior}"`);
    }
    if (errorBehavior !== "replace-content") {
      lines.push(`  errorBehavior="${errorBehavior}"`);
    }
    lines.push(`>`);
    if (useCustomSlots) {
      lines.push(`  <AsyncView.Loading>…</AsyncView.Loading>`);
      lines.push(`  <AsyncView.Refetching>…</AsyncView.Refetching>`);
      lines.push(`  <AsyncView.Empty>…</AsyncView.Empty>`);
      lines.push(`  <AsyncView.Error>`);
      lines.push(`    {(error, retry, hadContent) => (…)}`);
      lines.push(`  </AsyncView.Error>`);
      lines.push(`  <AsyncView.Content>`);
      lines.push(`    <ProfileCard profile={data} />`);
      lines.push(`  </AsyncView.Content>`);
    } else {
      lines.push(`  <ProfileCard profile={data} />`);
    }
    lines.push(`</AsyncView>`);
    return lines.join("\n");
  }, [isEmpty, refetchBehavior, errorBehavior, useCustomSlots]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, [
        "data-kui",
        "data-stale",
        "data-status",
        "data-representation",
        "aria-busy",
      ]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <div className="text-xs text-kui-text-muted">
          Current status:{" "}
          <span className="font-mono text-kui-text">{status}</span>
        </div>

        <Select
          value={refetchBehavior}
          onValueChange={(value) =>
            setRefetchBehavior(value as RefetchBehavior)
          }
          size="sm"
          options={REFETCH_BEHAVIORS}
          label="refetchBehavior"
        />

        <Select
          value={errorBehavior}
          onValueChange={(value) => setErrorBehavior(value as ErrorBehavior)}
          size="sm"
          options={ERROR_BEHAVIORS}
          label="errorBehavior"
        />

        <FormField
          as={Input}
          label="error message"
          controlProps={{
            size: "sm",
            placeholder: "Network timeout",
            value: errorMsg,
            onChange: (e) => setErrorMsg(e.target.value),
          }}
        />

        <Checkbox
          label="isEmpty (once loaded)"
          checked={isEmpty}
          onChange={(e) => setIsEmpty(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="custom slots (compound API)"
          checked={useCustomSlots}
          onChange={(e) => setUseCustomSlots(e.target.checked)}
          size="xs"
        />

        <p className="text-xs text-kui-text-muted">
          To see <code>errorBehavior=&quot;keep-content&quot;</code> actually
          keep content on screen: click <strong>Load</strong> first so
          there&apos;s a prior success, then click{" "}
          <strong>Load (will fail)</strong>. A first-ever failure (with no prior
          success) always behaves like <code>replace-content</code>, regardless
          of this setting — there&apos;s nothing to keep yet.
        </p>
      </div>
    </Container>
  );

  return (
    <Playground
      title="AsyncView"
      description="Orchestrates which slot renders from a status prop. Composes Loader, EmptyState and Feedback for its default visuals, and lets you override any slot — via props (loadingSlot, errorSlot, …) or compound children (AsyncView.Loading, AsyncView.Error, …)."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-kui='async-view'] > *"
    />
  );
}
