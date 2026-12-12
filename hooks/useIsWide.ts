import { useWindowDimensions } from 'react-native';
import { WIDE_BREAKPOINT } from '@/constants/theme';
import { useMounted } from './useMounted';

/**
 * Hydration-safe breakpoint. The static HTML is rendered without a window, so the first client
 * render must match it (narrow layout). The wide layout is applied right after mount.
 */
export function useIsWide(): boolean {
  const { width } = useWindowDimensions();
  const mounted = useMounted();
  return mounted && width >= WIDE_BREAKPOINT;
}
