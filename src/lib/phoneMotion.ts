import { useEffect, useState } from "react";

/** Reduced motion retains a short fade, never a slide or zoom. */
export function phoneMotion(transform: string, closing: boolean, reduced: boolean) {
  const hidden = reduced ? { opacity: 0 } : { transform, opacity: 0, borderRadius: "22px" };
  const visible = reduced ? { opacity: 1 } : { transform: "none", opacity: 1, borderRadius: "0px" };
  return {
    frames: closing ? [visible, hidden] : [hidden, visible],
    options: { duration: reduced ? 150 : 350, easing: "cubic-bezier(0.32,0.72,0,1)" },
  };
}

/** Keep the last banner visible just long enough to animate its dismissal. */
export function useExitingBanner<T>(value: T | null) {
  const [retained, setRetained] = useState(value);
  useEffect(() => {
    if (value !== null) {
      setRetained(value);
      return;
    }
    const timer = setTimeout(() => setRetained(null), 180);
    return () => clearTimeout(timer);
  }, [value]);
  return { displayed: value ?? retained, exiting: value === null };
}