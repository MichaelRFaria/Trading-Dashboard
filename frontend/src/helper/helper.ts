export type DisplayCurrency = 'USD' | 'GBP' | 'EUR';

// todo add api to retrieve and cache exchange rates!!!
const USD_EXCHANGE_RATES: Record<DisplayCurrency, number> = {
  USD: 1,
  GBP: 0.78,
  EUR: 0.93,
};

// converts usd to a given currency
export function convertUsdToCurrency(
  amountInUsd: number,
  currency: DisplayCurrency,
): number {
  return amountInUsd * USD_EXCHANGE_RATES[currency];
}

// converts from a given currency to the currency to be displayed (only used in SearchResults.tsx)
export function convertCurrencyAmount(
  amount: number,
  fromCurrency: string | undefined,
  toCurrency: DisplayCurrency,
): number {
  const sourceCurrency = fromCurrency?.toUpperCase() as
    DisplayCurrency | undefined;
  if (!sourceCurrency || !(sourceCurrency in USD_EXCHANGE_RATES)) return amount;
  return (
    (amount / USD_EXCHANGE_RATES[sourceCurrency]) *
    USD_EXCHANGE_RATES[toCurrency]
  );
}

export function calculatePortfolioReturnPercentage(
  gain: number,
  portfolioValue: number,
) {
  return ((gain / portfolioValue) * 100).toFixed(2);
}
