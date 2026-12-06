export type StockSymbolLookupRequest = {
  stock_symbol: string;
};

export type StockSymbolLookupResponse =
  StockSymbolLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockSymbolLookupResponseSuccess = {
  description: string;
  stock_symbol: string;
  type: string;
};

export type StockAnalystLookupResponse =
  StockAnalystLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockAnalystLookupResponseSuccess = {
  strongBuy: number;
  buy: number;
  hold: number;
  strongSell: number;
  sell: number;
  period: string;
  symbol: string;
};

export type StockEarningsLookupResponse =
  StockEarningsLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockEarningsLookupResponseSuccess = {
  data: StockEarningsDataItem[];
};

export type StockEarningsDataItem = {
  date: string;
  epsActual: number;
  epsEstimate: number;
  hour: string;
  quarter: number;
  revenueActual: number;
  revenueEstimate: number;
  symbol: string;
  year: number;
};

export type StockEarningsSurprisesLookupResponse =
  | StockEarningsSurprisesLookupResponseSuccess
  | StockSymbolLookupResponseFailure;

export type StockEarningsSurprisesLookupResponseSuccess = {
  data: StockEarningsSurprisesDataItem[];
};

export type StockEarningsSurprisesDataItem = {
  actual: number;
  estimate: number;
  period: string;
  quarter: number;
  surprise: number;
  surprisePercent: number;
  symbol: string;
  year: number;
};

export type StockSymbolLookupResponseFailure = {
  message: string;
  error: string;
  statusCode: number;
};

export type HoldingValue = {
  stock_symbol: string;
  value: number;
};

export type GainsResponse = {
  lifetime_realised_gains: number;
  lifetime_unrealised_gains: number;
  todays_realised_gains: number;
  todays_unrealised_gains: number;
};

export type FinnhubPriceLookupResponse =
  FinnhubPriceLookupResponseSuccess | FinnhubPriceLookupResponseFailure;

export type FinnhubPriceLookupResponseSuccess = {
  current: number;
  change: number;
  percent_change: number;
  high: number;
  low: number;
  open: number;
  previous_close: number;
};

export type FinnhubPriceLookupResponseFailure = {
  message: string;
  error: string;
  statusCode: number;
};
