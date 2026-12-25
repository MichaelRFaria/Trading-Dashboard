// function to get the authenticated user
import {
  FinnhubPriceLookupResponse,
  GainsResponse,
  StockAnalystLookupResponse,
  StockCompanyBasicFinancialsLookupResponse,
  StockCompanyNewsLookupResponse,
  StockCompanyPeersLookupResponse,
  StockCompanyProfileLookupResponse,
  StockEarningsLookupResponse,
  StockEarningsSurprisesLookupResponse,
  StockFilingsLookupResponse,
  StockFinancialsReportedLookupResponse,
  StockInsiderSentimentLookupResponse,
  StockInsiderTransactionsLookupResponse,
  StockIpoCalendarResponse,
  StockLobbyingLookupResponse,
  StockMarketHolidayResponse,
  StockMarketNewsResponse,
  StockMarketStatusResponse,
  StockSymbolLookupRequest,
  StockSymbolLookupResponse,
  StockUsaSpendingLookupResponse,
  StockUsptoPatentLookupResponse,
} from '@/src/types/finnhub';
import {
  AuthenticatedUserResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '@/src/types/user';
import {
  WatchlistPricesResponse,
  WatchlistRequest,
  WatchlistResponse,
} from '@/src/types/watchlist';
import {
  TradeBasicResponse,
  TradeRequest,
  TradeResponse,
} from '@/src/types/trade';
import { HistoryRequest, HistoryResponse } from '@/src/types/history';
import {
  AccountActionRequest,
  AccountActionResponse,
  AccountsResponse,
  BalanceTransferRequest,
  BalanceUpdateRequest,
  BalanceUpdateResponse,
} from '@/src/types/account';
import { HoldingsPricesResponse } from '@/src/types/holding';
import {
  TwelvedataStockSymbolLookupRequest,
  TwelvedataStockSymbolLookupResponse,
} from '@/src/types/twelvedata';

export async function getCurrentUser(): Promise<AuthenticatedUserResponse | null> {
  return await fetchUrl('/users/me', 'GET');
}

// function to register a user
export async function registerAccount(
  data: RegisterRequest,
): Promise<RegisterResponse | null> {
  return await fetchUrl<RegisterResponse>('/users/register', 'POST', data);
}

export async function loginAccount(
  data: LoginRequest,
): Promise<LoginResponse | null> {
  return await fetchUrl<LoginResponse>('/auth/login', 'POST', data);
}

export async function logoutAccount(): Promise<boolean | null> {
  return await fetchUrl<boolean>('/auth/logout', 'POST');
}

export async function getWatchlistData(): Promise<WatchlistResponse | null> {
  return await fetchUrl<WatchlistResponse>('/watchlist/watchlist', 'GET');
}

export async function getWatchlistPrices(): Promise<WatchlistPricesResponse | null> {
  return await fetchUrl<WatchlistPricesResponse>('/watchlist/prices', 'GET');
}

export async function addToWatchlist(
  data: WatchlistRequest,
): Promise<WatchlistResponse | null> {
  return await fetchUrl<WatchlistResponse>('/watchlist/add', 'POST', data);
}

export async function deleteFromWatchlist(
  data: WatchlistRequest,
): Promise<WatchlistResponse | null> {
  return await fetchUrl<WatchlistResponse>('/watchlist/delete', 'DELETE', data);
}

export async function updateWatchlist(
  data: WatchlistRequest,
): Promise<WatchlistResponse | null> {
  return await fetchUrl<WatchlistResponse>('/watchlist/update', 'POST', data);
}
export async function getHoldingsData(): Promise<TradeResponse | null> {
  return await fetchUrl<TradeResponse>('/holdings/holdings', 'GET');
}

export async function getHoldingsPrices(): Promise<HoldingsPricesResponse | null> {
  return await fetchUrl<HoldingsPricesResponse>('/holdings/prices', 'GET');
}

export async function buyHolding(
  data: TradeRequest,
): Promise<TradeBasicResponse | null> {
  return await fetchUrl<TradeBasicResponse>('/trade/buy', 'POST', data);
}

export async function sellHolding(
  data: TradeRequest,
): Promise<TradeBasicResponse | null> {
  return await fetchUrl<TradeBasicResponse>('/trade/sell', 'POST', data);
}

export async function getHistory(
  data: HistoryRequest,
): Promise<HistoryResponse | null> {
  const params = new URLSearchParams();

  // all properties are optional so check if each property is not undefined
  if (data.stock_symbol !== undefined) {
    params.set('stock_symbol', data.stock_symbol);
  }

  if (data.quantity_from !== undefined) {
    params.set('quantity_from', data.quantity_from.toString());
  }

  if (data.quantity_to !== undefined) {
    params.set('quantity_to', data.quantity_to.toString());
  }

  if (data.price_from !== undefined) {
    params.set('price_from', data.price_from.toString());
  }

  if (data.price_to !== undefined) {
    params.set('price_to', data.price_to.toString());
  }

  if (data.type !== undefined) {
    params.set('type', data.type);
  }

  if (data.date_from !== undefined) {
    params.set('date_from', data.date_from);
  }

  if (data.date_to !== undefined) {
    params.set('date_to', data.date_to);
  }

  return await fetchUrl<HistoryResponse>(
    `/trade/history?${params.toString()}`,
    'GET',
  );
}

export async function getGains(): Promise<GainsResponse | null> {
  return await fetchUrl<GainsResponse>('/trade/gains', 'GET');
}

export async function finnhubStockSymbolLookup(
  data: StockSymbolLookupRequest,
): Promise<StockSymbolLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockSymbolLookupResponse>(
    `/finnhub/symbol-lookup?${params.toString()}`,
    'GET',
  );
}

export async function finnhubPriceLookup(
  data: StockSymbolLookupRequest,
): Promise<FinnhubPriceLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<FinnhubPriceLookupResponse>(
    `/finnhub/price?${params.toString()}`,
    'GET',
  );
}

export async function finnhubAnalystRecommendations(
  data: StockSymbolLookupRequest,
): Promise<StockAnalystLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockAnalystLookupResponse>(
    `/finnhub/analyst-recommendations?${params.toString()}`,
    'GET',
  );
}

export async function finnhubEarningsCalendar(
  data: StockSymbolLookupRequest,
): Promise<StockEarningsLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockEarningsLookupResponse>(
    `/finnhub/earnings-calendar?${params.toString()}`,
    'GET',
  );
}

export async function finnhubEarningsSurprises(
  data: StockSymbolLookupRequest,
): Promise<StockEarningsSurprisesLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockEarningsSurprisesLookupResponse>(
    `/finnhub/eps-surprises?${params.toString()}`,
    'GET',
  );
}

export async function finnhubInsiderSentiment(
  data: StockSymbolLookupRequest,
): Promise<StockInsiderSentimentLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockInsiderSentimentLookupResponse>(
    `/finnhub/insider-sentiment?${params.toString()}`,
    'GET',
  );
}

export async function finnhubInsiderTransactions(
  data: StockSymbolLookupRequest,
): Promise<StockInsiderTransactionsLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockInsiderTransactionsLookupResponse>(
    `/finnhub/insider-transactions?${params.toString()}`,
    'GET',
  );
}

export async function finnhubFilings(
  data: StockSymbolLookupRequest,
): Promise<StockFilingsLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockFilingsLookupResponse>(
    `/finnhub/filings?${params.toString()}`,
    'GET',
  );
}

export async function finnhubFinancialsReported(
  data: StockSymbolLookupRequest,
): Promise<StockFinancialsReportedLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockFinancialsReportedLookupResponse>(
    `/finnhub/financials-reported?${params.toString()}`,
    'GET',
  );
}

export async function finnhubCompanyBasicFinancials(
  data: StockSymbolLookupRequest,
): Promise<StockCompanyBasicFinancialsLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockCompanyBasicFinancialsLookupResponse>(
    `/finnhub/company-basic-financials?${params.toString()}`,
    'GET',
  );
}

export async function finnhubCompanyPeers(
  data: StockSymbolLookupRequest,
): Promise<StockCompanyPeersLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockCompanyPeersLookupResponse>(
    `/finnhub/company-peers?${params.toString()}`,
    'GET',
  );
}

export async function finnhubCompanyNews(
  data: StockSymbolLookupRequest,
): Promise<StockCompanyNewsLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockCompanyNewsLookupResponse>(
    `/finnhub/company-news?${params.toString()}`,
    'GET',
  );
}

export async function finnhubCompanyProfile(
  data: StockSymbolLookupRequest,
): Promise<StockCompanyProfileLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockCompanyProfileLookupResponse>(
    `/finnhub/company-profile?${params.toString()}`,
    'GET',
  );
}

export async function finnhubStockLobbying(
  data: StockSymbolLookupRequest,
): Promise<StockLobbyingLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockLobbyingLookupResponse>(
    `/finnhub/stock-lobbying?${params.toString()}`,
    'GET',
  );
}

export async function finnhubStockUsaSpending(
  data: StockSymbolLookupRequest,
): Promise<StockUsaSpendingLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockUsaSpendingLookupResponse>(
    `/finnhub/stock-usa-spending?${params.toString()}`,
    'GET',
  );
}

export async function finnhubStockUsptoPatent(
  data: StockSymbolLookupRequest,
): Promise<StockUsptoPatentLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
  });

  return await fetchUrl<StockUsptoPatentLookupResponse>(
    `/finnhub/stock-uspto-patent?${params.toString()}`,
    'GET',
  );
}

export async function finnhubIpoCalendar(): Promise<StockIpoCalendarResponse | null> {
  return await fetchUrl<StockIpoCalendarResponse>(
    '/finnhub/ipo-calendar',
    'GET',
  );
}

export async function finnhubMarketNews(): Promise<StockMarketNewsResponse | null> {
  return await fetchUrl<StockMarketNewsResponse>('/finnhub/market-news', 'GET');
}

export async function finnhubMarketHoliday(): Promise<StockMarketHolidayResponse | null> {
  return await fetchUrl<StockMarketHolidayResponse>(
    '/finnhub/market-holiday',
    'GET',
  );
}

export async function finnhubMarketStatus(): Promise<StockMarketStatusResponse | null> {
  return await fetchUrl<StockMarketStatusResponse>(
    '/finnhub/market-status',
    'GET',
  );
}

export async function twelvedataTimeSeries(
  data: TwelvedataStockSymbolLookupRequest,
): Promise<TwelvedataStockSymbolLookupResponse | null> {
  const params = new URLSearchParams({
    stock_symbol: data.stock_symbol,
    interval: data.interval,
  });

  return await fetchUrl<TwelvedataStockSymbolLookupResponse>(
    `/twelvedata/time-series?${params.toString()}`,
    'GET',
  );
}

// gets the user's accounts
export async function getAccounts(): Promise<AccountsResponse | null> {
  return await fetchUrl<AccountsResponse>('/account/accounts', 'GET');
}

// deposits balance into the selected account
export async function depositBalance(
  data: BalanceUpdateRequest,
): Promise<BalanceUpdateResponse | null> {
  return await fetchUrl<BalanceUpdateResponse>(
    '/account/deposit',
    'POST',
    data,
  );
}

// withdraws balance from the selected account
export async function withdrawBalance(
  data: BalanceUpdateRequest,
): Promise<BalanceUpdateResponse | null> {
  return await fetchUrl<BalanceUpdateResponse>(
    '/account/withdraw',
    'POST',
    data,
  );
}

// transfers balance from the selected account to the given account
export async function transferBalance(
  data: BalanceTransferRequest,
): Promise<BalanceUpdateResponse | null> {
  return await fetchUrl<BalanceUpdateResponse>(
    '/account/transfer',
    'POST',
    data,
  );
}

// updates the user's selected account
export async function updateSelectedAccount(
  data: AccountActionRequest,
): Promise<AccountActionResponse | null> {
  return await fetchUrl<AccountActionResponse>('/account/update', 'PUT', data);
}

// deletes the given user account
export async function deleteAccount(
  data: AccountActionRequest,
): Promise<AccountActionResponse | null> {
  return await fetchUrl<AccountActionResponse>(
    '/account/delete',
    'DELETE',
    data,
  );
}

// creates a new account
export async function createAccount(): Promise<AccountActionResponse | null> {
  return await fetchUrl<AccountActionResponse>('/account/create', 'POST');
}

// helper function to make HTTP calls
async function fetchUrl<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: unknown,
): Promise<T | null> {
  const url = 'http://localhost:3001' + path;

  const options: RequestInit = {
    method: method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // allows cookies
    cache: 'no-store',
  };

  // if the method is not a GET request and there is data, stringify the data and add it to the options
  if (method !== 'GET' && data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    return null;
  }
}
