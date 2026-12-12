import { useEffect, useState } from 'react';

/** False during static render and the first client render, true afterwards. Avoids hydration mismatches. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
