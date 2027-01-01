interface MediaSubscription {
  mql: MediaQueryList;
  listeners: Set<() => void>;
}

const subscriptions = new Map<string, MediaSubscription>();

function getOrCreateSubscription(query: string): MediaSubscription {
  let sub = subscriptions.get(query);
  if (sub) return sub;

  const mql = window.matchMedia(query);
  const listeners = new Set<() => void>();
  sub = { mql, listeners };
  subscriptions.set(query, sub);
  return sub;
}

export function subscribeToMediaQuery(query: string | null, onChange: () => void): () => void {
  if (query === null || typeof window === "undefined") {
    return () => {};
  }

  const sub = getOrCreateSubscription(query);
  sub.listeners.add(onChange);

  const handleChange = () => {
    sub.listeners.forEach((listener) => listener());
  };

  if (sub.listeners.size === 1) {
    sub.mql.addEventListener("change", handleChange);
  }

  return () => {
    sub.listeners.delete(onChange);
    if (sub.listeners.size === 0) {
      sub.mql.removeEventListener("change", handleChange);
      subscriptions.delete(query);
    }
  };
}

export function getMediaQuerySnapshot(query: string | null): boolean {
  if (query === null || typeof window === "undefined") return false;
  return getOrCreateSubscription(query).mql.matches;
}

