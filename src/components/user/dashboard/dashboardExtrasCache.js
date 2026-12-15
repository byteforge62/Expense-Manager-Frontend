// Small per-user cache for the dashboard's extra bills / purchases lists.
// Expanding a section fetches the remaining entries once and stores them
// here, so opening it again is instant and makes no request.

const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 20;

const entries = new Map();

export const readCachedList = (key) => {
  if (!key) return undefined;

  const entry = entries.get(key);

  if (!entry) return undefined;

  if (entry.expiresAt <= Date.now()) {
    entries.delete(key);
    return undefined;
  }

  return entry.value;
};

export const writeCachedList = (key, value) => {
  if (!key || !Array.isArray(value)) return;

  entries.delete(key);
  entries.set(key, { value, expiresAt: Date.now() + TTL_MS });

  while (entries.size > MAX_ENTRIES) {
    entries.delete(entries.keys().next().value);
  }
};

export const clearExtrasCache = () => {
  entries.clear();
};
