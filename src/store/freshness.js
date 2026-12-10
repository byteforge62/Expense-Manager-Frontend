// Freshness guard for Redux slices.
//
// A slice records when its data arrived and for which user. A page can then
// render the cached rows immediately and skip the mount fetch while the data
// is still fresh, instead of showing a skeleton for a request it already made.

export const FRESH_TTL_MS = 60_000;

/**
 * True when the slice holds data younger than `ttlMs` that belongs to `userId`.
 * A slice fetched for another user is never fresh, so switching accounts still
 * reloads.
 */
export const isFresh = (
  slice,
  { ttlMs = FRESH_TTL_MS, now = Date.now(), userId } = {},
) => {
  if (!slice?.lastFetchedAt) {
    return false;
  }

  if (userId !== undefined) {
    if (slice.lastFetchedFor == null) {
      return false;
    }

    if (String(slice.lastFetchedFor) !== String(userId)) {
      return false;
    }
  }

  return now - slice.lastFetchedAt < ttlMs;
};
