export type TwelvedataStockSymbolLookupRequest = {
  stock_symbol: string;

  interval: '1min' | '1h' | '1day' | '1week' | '1month';
};

export type TwelvedataStockSymbolLookupResponse = {
  meta: TwelveDataPriceResponseMetadata;
  values: TwelveDataPriceResponseValue[];
  status: string;
};

export type TwelveDataPriceResponseMetadata = {
  symbol: string;
  interval: string;
  currency: string;
  exchange_timezone: string;
  exchange: string;
  mic_code: string;
  type: string;
};

export type TwelveDataPriceResponseValue = {
  datetime: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
};
