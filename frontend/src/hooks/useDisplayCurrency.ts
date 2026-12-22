'use client';

import { useSyncExternalStore } from 'react';
import {
  getDisplayCurrency,
  subscribeToDisplayCurrency,
} from '@/src/helper/currency';
import type { DisplayCurrency } from '@/src/helper/helper';

// subscribes to the displayed currency key in the browser's local storage
// allows each component to update the currency to display when the key changes
export default function useDisplayCurrency(): DisplayCurrency {
  return useSyncExternalStore(
    subscribeToDisplayCurrency,
    getDisplayCurrency,
    () => 'USD',
  );
}
