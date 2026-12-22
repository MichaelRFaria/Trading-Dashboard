import type { DisplayCurrency } from '@/src/helper/helper';
import { convertUsdToCurrency } from '@/src/helper/helper';

const CURRENCY_STORAGE_KEY = 'trading-dashboard-currency';
const CURRENCY_CHANGE_EVENT = 'trading-dashboard-currency-change';

const supportedCurrencies: DisplayCurrency[] = ['USD', 'GBP', 'EUR'];

// gets preferred currency to display from browser local storage
export function getDisplayCurrency(): DisplayCurrency {
  if (typeof window === 'undefined') return 'USD';

  const savedCurrency = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
  return supportedCurrencies.includes(savedCurrency as DisplayCurrency)
    ? (savedCurrency as DisplayCurrency)
    : 'USD';
}

// changes saved displayed currency in local storage (only used in Settings.tsx, display currency setting)
export function setDisplayCurrency(currency: DisplayCurrency) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
  window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
}

export function subscribeToDisplayCurrency(callback: () => void) {
  window.addEventListener(CURRENCY_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener(CURRENCY_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

// formats an amount in USD to the given currency
export function formatCurrency(
  amountInUsd: number,
  currency: DisplayCurrency,
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertUsdToCurrency(amountInUsd, currency));
}
