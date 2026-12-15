import { useSyncExternalStore } from 'react';
import { subscribe, getSnapshot } from '../lib/pwa.js';

export function usePwa() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
