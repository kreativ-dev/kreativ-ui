"use client";

import {
  type ElementType,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  useSyncExternalStore,
} from "react";

import { isDev } from "@/utils/env";

import {
  ColorMode,
  DefaultsProvider,
  ThemeContext,
  ThemeOverride,
  type UIProviderDefaults,
} from "@splenddev/kreativ-core";

import { resolveTokens, tokensToCssVars } from "@splenddev/kreativ-core/utils";

import { useThemeModePersistence } from "@splenddev/kreativ-core/hooks";
import { extendTheme } from "@/theme";
import { OverlayRootContext } from "@/components/overlays/overlay/overlay.context";
import {
  ConfirmHost,
  DialogProvider,
  ToastProvider,
  ToastViewport,
} from "@/components";

/** Props for {@link KreativUIProvider}. */
export interface UIProviderProps {
  /** Your app. Everything inside gets the theme, color mode, overlays and provider defaults. */
  children: ReactNode;
  /**
   * Overrides merged over the default theme. Pass a stable reference (define it at
   * module scope): the resolved theme is memoized on this object.
   */
  theme?: ThemeOverride;
  /**
   * Default props applied to every matching Kreativ component inside this provider.
   * Props passed at the call site always win. Nested providers merge over their
   * parent's defaults (inner wins).
   *
   * Define the object once at module scope with `defineDefaults`. An inline object
   * literal changes identity every render and re-renders every component that reads
   * provider defaults.
   *
   * @example
   * ```tsx
   * const defaults = defineDefaults({
   *   Button: { variant: "outline", size: "sm" },
   *   Dialog: { Content: { size: "lg" } },
   * });
   *
   * <KreativUIProvider defaults={defaults}>
   *   <App />
   * </KreativUIProvider>
   * ```
   */
  defaults?: UIProviderDefaults;
  /**
   * Initial color mode. `"system"` follows the operating system's light/dark
   * preference and updates live when it changes.
   * @defaultValue "system"
   */
  defaultMode?: ColorMode;
  /**
   * Remember the chosen color mode between visits, restoring it on load.
   * @defaultValue false
   */
  persistMode?: boolean;
  /**
   * Storage key used when `persistMode` is on.
   * @defaultValue "kreativ-ui-color-mode"
   */
  storageKey?: string;
  /**
   * Element or component rendered as the provider's wrapper. It also becomes the
   * root that overlays (dialogs, toasts) render into, so it must accept a `ref`,
   * `className` and `style`.
   * @defaultValue "div"
   */
  as?: ElementType;
  /**
   * Fallback size token for sized components that aren't given a size. Must be a
   * key of `theme.sizes`; in development, an unknown key logs an error.
   * @defaultValue "md"
   */
  fallbackSize?: string;
  /** Background applied to the wrapper element. Overridden by `style`. */
  background?: string;
  /** Text color applied to the wrapper element. Overridden by `style`. */
  textColor?: string;
  /** Extra class names for the wrapper element. */
  className?: string;
  /** Inline styles for the wrapper element. Applied after the theme's CSS variables. */
  style?: React.CSSProperties;
}

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useSystemPrefersDark() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
}

/**
 * Root provider for Kreativ UI. Applies the theme as CSS variables, manages light /
 * dark / system color mode, hosts dialogs, toasts and confirms, and supplies default
 * props to every Kreativ component inside it.
 *
 * Render it once near the root of your app. You can nest providers to scope a theme
 * or defaults to one region; inner `defaults` merge over the outer ones.
 *
 * @example
 * ```tsx
 * <KreativUIProvider theme={myTheme} defaults={defaults} persistMode>
 *   <App />
 * </KreativUIProvider>
 * ```
 */
export function KreativUIProvider({
  children,
  theme: themeOverride,
  defaults,
  defaultMode = "system",
  persistMode = false,
  storageKey = "kreativ-ui-color-mode",
  as = "div",
  fallbackSize = "md",
  textColor,
  background,
  style,
  className,
}: UIProviderProps) {
  const [mode, setMode] = useState<ColorMode>(defaultMode);
  const [overlayRoot, setOverlayRoot] = useState<HTMLDivElement | null>(null);

  useThemeModePersistence(mode, setMode, storageKey, persistMode);

  const systemPrefersDark = useSystemPrefersDark();

  const resolvedMode: "light" | "dark" =
    mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode;

  const theme = useMemo(() => extendTheme(themeOverride), [themeOverride]);

  const resolvedTokens = useMemo(
    () => resolveTokens(theme.tokens, theme.semanticTokens, resolvedMode),
    [theme.tokens, theme.semanticTokens, resolvedMode],
  );

  const cssVars = useMemo(
    () => tokensToCssVars(resolvedTokens, resolvedMode, theme.intensity),
    [resolvedTokens, resolvedMode, theme.intensity],
  );

  useEffect(() => {
    if (isDev() && !theme.sizes[fallbackSize]) {
      console.error(
        `[kreativ-ui/KreativUIProvider] fallbackSize="${fallbackSize}" is not a registered size in theme.sizes.`,
      );
    }
  }, [theme.sizes, fallbackSize]);

  const contextValue = useMemo(
    () => ({
      theme,
      mode,
      resolvedMode,
      setMode,
      fallbackSize,
      tokens: resolvedTokens,
    }),
    [theme, mode, resolvedMode, fallbackSize, resolvedTokens],
  );

  const Tag = as ?? "div";

  return (
    <ThemeContext.Provider value={contextValue}>
      <DefaultsProvider defaults={defaults}>
        <OverlayRootContext.Provider value={overlayRoot}>
          <DialogProvider>
            <ToastProvider>
              <Tag
                ref={setOverlayRoot}
                data-kreativ-ui-theme={resolvedMode}
                className={[
                  resolvedMode === "dark" ? "dark" : undefined,
                  className,
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  ...cssVars,
                  ...(background && { background }),
                  ...(textColor && { color: textColor }),
                  ...style,
                }}
              >
                {children}
                <ConfirmHost />
                <ToastViewport placement="bottom-end" container={overlayRoot} />
              </Tag>
            </ToastProvider>
          </DialogProvider>
        </OverlayRootContext.Provider>
      </DefaultsProvider>
    </ThemeContext.Provider>
  );
}
