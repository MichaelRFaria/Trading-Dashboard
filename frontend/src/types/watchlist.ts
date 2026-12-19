import {
  FinnhubPriceLookupResponse,
  FinnhubPriceLookupResponseSuccess,
} from '@/src/types/finnhub';

export type WatchlistRequest = {
  stock_symbol: string;
  price_type?: string;
  price_target?: string;
  notes?: string;
};

export type WatchlistResponse = WatchlistFailureResponse | WatchlistData;

export type WatchlistFailureResponse = {
  message: string;
};

export type WatchlistData = {
  data: WatchlistDataItem[];
};

export type WatchlistDataItem = {
  id: number;
  stock_symbol: string;
  price_type?: string;
  price_target?: string;
  notes?: string;
  user_id: number;
};

export type WatchlistPricesResponse = {
  data: Record<string, FinnhubPriceLookupResponse>;
};

export type WatchlistPricesData = Record<
  string,
  FinnhubPriceLookupResponseSuccess
>;
