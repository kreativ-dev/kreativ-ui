import { useEffect, useRef } from "react";

type ShortcutHandler = (event: KeyboardEvent) => void;

interface KeyboardShortcutOptions {
  shouldHandle?: (event: KeyboardEvent) => boolean;
}

export function useKeyboardShortcuts(
  enabled: boolean,
  shortcuts: Record<string, ShortcutHandler>,
  deps: unknown[] = [],
  options: KeyboardShortcutOptions = {},
) {
  const ref = useRef<HTMLElement | null>(null);

  const shortcutsRef = useRef(shortcuts);
  const shouldHandleRef = useRef(options.shouldHandle);

  shortcutsRef.current = shortcuts;
  shouldHandleRef.current = options.shouldHandle;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const isCtrlOrMeta = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      let keyStr = "";

      if (isCtrlOrMeta) keyStr += "ctrl+";
      if (event.shiftKey) keyStr += "shift+";

      keyStr += key;

      const handler = shortcutsRef.current[keyStr];

      if (!handler) return;

      if (shouldHandleRef.current?.(event) === false) {
        return;
      }

      event.preventDefault();
      handler(event);
    };

    const element = ref.current;

    if (!element) return;

    element.addEventListener("keydown", handleKeyDown);

    return () => {
      element.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, ...deps]);

  return ref;
}
