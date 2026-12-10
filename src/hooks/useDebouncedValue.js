import { useEffect, useState } from "react";

// Returns the value only after it has stopped changing for `delayMs`.
// Search boxes use it so a list is filtered once per pause, not per keystroke.

export const useDebouncedValue = (value, delayMs = 250) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
};
