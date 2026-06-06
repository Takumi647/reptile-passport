export const FEED_ITEMS_STORAGE_KEY = "reptile-passport:feed-items:v1";

const FEED_ITEMS_STORAGE_EVENT = "reptile-passport:feed-items-changed";
const DEFAULT_FEED_ITEMS = ["跳跳", "微毛乳鼠", "小白鼠", "乳鼠"];

export function readFeedItemsSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(FEED_ITEMS_STORAGE_KEY);
}

export function parseFeedItemsSnapshot(raw: string | null): string[] {
  if (!raw) return DEFAULT_FEED_ITEMS;

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_FEED_ITEMS;

    const items = parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);

    return [...new Set(items)];
  } catch {
    return DEFAULT_FEED_ITEMS;
  }
}

export function addFeedItem(name: string): string[] {
  if (typeof window === "undefined") return DEFAULT_FEED_ITEMS;

  const trimmed = name.trim();
  if (!trimmed) return parseFeedItemsSnapshot(readFeedItemsSnapshot());

  const nextItems = [...new Set([...parseFeedItemsSnapshot(readFeedItemsSnapshot()), trimmed])];
  window.localStorage.setItem(FEED_ITEMS_STORAGE_KEY, JSON.stringify(nextItems));
  window.dispatchEvent(new Event(FEED_ITEMS_STORAGE_EVENT));
  return nextItems;
}

export function removeFeedItem(name: string): string[] {
  if (typeof window === "undefined") return DEFAULT_FEED_ITEMS;

  const nextItems = parseFeedItemsSnapshot(readFeedItemsSnapshot()).filter((item) => item !== name);
  window.localStorage.setItem(FEED_ITEMS_STORAGE_KEY, JSON.stringify(nextItems));
  window.dispatchEvent(new Event(FEED_ITEMS_STORAGE_EVENT));
  return nextItems;
}

export function subscribeToFeedItems(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === FEED_ITEMS_STORAGE_KEY) listener();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(FEED_ITEMS_STORAGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(FEED_ITEMS_STORAGE_EVENT, listener);
  };
}
