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

export type StockInsiderSentimentLookupResponse =
  StockInsiderSentimentLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockInsiderSentimentLookupResponseSuccess = {
  data: StockInsiderSentimentDataItem[];
  symbol: string;
};

export type StockInsiderSentimentDataItem = {
  symbol: string;
  year: number;
  month: number;
  change: number;
  mspr: number;
};

export type StockInsiderTransactionsLookupResponse =
  | StockInsiderTransactionsLookupResponseSuccess
  | StockSymbolLookupResponseFailure;

export type StockInsiderTransactionsLookupResponseSuccess = {
  data: StockInsiderTransactionsDataItem[];
  symbol: string;
};

export type StockInsiderTransactionsDataItem = {
  name: string;
  share: number;
  change: number;
  filingDate: string;
  transactionDate: string;
  transactionCode: string;
  transactionPrice: number;
};

export type StockFilingsLookupResponse =
  StockFilingsLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockFilingsLookupResponseSuccess = {
  data: StockFilingsDataItem[];
};

export type StockFilingsDataItem = {
  accessNumber: string;
  symbol: string;
  cik: string;
  form: string;
  filedDate: string;
  acceptedDate: string;
  reportUrl: string;
  filingUrl: string;
};

export type StockFinancialsReportedLookupResponse =
  | StockFinancialsReportedLookupResponseSuccess
  | StockSymbolLookupResponseFailure;

export type StockFinancialsReportedLookupResponseSuccess = {
  cik: string;
  data: StockFinancialsReportedDataItem[];
  symbol: string;
};

export type StockFinancialsReportedDataItem = {
  accessNumber: string;
  symbol: string;
  cik: string;
  year: number;
  quarter: number;
  form: string;
  startDate: string;
  endDate: string;
  filedDate: string;
  acceptedDate: string;
  report: {
    bs: Record<string, StockReportedFinancialLineItem>;
    cf: Record<string, StockReportedFinancialLineItem>;
    ic: Record<string, StockReportedFinancialLineItem>;
  };
};

export type StockReportedFinancialLineItem = {
  concept: string;
  unit: string;
  label: string;
  value: number;
};

export type StockCompanyBasicFinancialsLookupResponse =
  | StockCompanyBasicFinancialsLookupResponseSuccess
  | StockSymbolLookupResponseFailure;

export type StockCompanyBasicFinancialsLookupResponseSuccess = {
  series: Record<string, Record<string, StockMetricSeriesItem[]>>;
  metric: Record<string, number | string | null>;
  metricType: string;
  symbol: string;
};

export type StockMetricSeriesItem = {
  period: string;
  v: number;
};

export type StockCompanyPeersLookupResponse =
  StockCompanyPeersLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockCompanyPeersLookupResponseSuccess = {
  data: string[];
};

export type StockCompanyNewsLookupResponse =
  StockCompanyNewsLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockCompanyNewsLookupResponseSuccess = {
  data: StockCompanyNewsDataItem[];
};

export type StockCompanyNewsDataItem = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

export type StockCompanyProfileLookupResponse =
  StockCompanyProfileLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockCompanyProfileLookupResponseSuccess = {
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  marketCapitalization: number;
  name: string;
  phone: string;
  shareOutstanding: number;
  ticker: string;
  weburl: string;
  logo: string;
  finnhubIndustry: string;
};

export type StockLobbyingLookupResponse =
  StockLobbyingLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockLobbyingLookupResponseSuccess = {
  data: StockLobbyingDataItem[];
  symbol: string;
};

export type StockLobbyingDataItem = {
  symbol: string;
  name: string;
  description: string;
  country: string;
  uuid: string;
  year: number;
  period: string;
  type: string;
  documentUrl: string;
  income: number | null;
  expenses: number | null;
  postedName: string;
  dtPosted: string;
  clientId: string;
  registrantId: string;
  senateId: string;
  houseRegistrantId: string;
};

export type StockUsaSpendingLookupResponse =
  StockUsaSpendingLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockUsaSpendingLookupResponseSuccess = {
  data: StockUsaSpendingDataItem[];
  symbol: string;
};

export type StockUsaSpendingDataItem = {
  symbol: string;
  recipientName: string;
  recipientParentName: string;
  country: string;
  totalValue: number;
  actionDate: string;
  performanceStartDate: string;
  performanceEndDate: string;
  awardingAgencyName: string;
  awardingSubAgencyName: string;
  awardingOfficeName: string;
  performanceCountry: string;
  performanceCity: string;
  performanceCounty: string;
  performanceState: string;
  performanceZipCode: string;
  performanceCongressionalDistrict: string;
  awardDescription: string;
  naicsCode: string;
  permalink: string;
};

export type StockUsptoPatentLookupResponse =
  StockUsptoPatentLookupResponseSuccess | StockSymbolLookupResponseFailure;

export type StockUsptoPatentLookupResponseSuccess = {
  data: StockUsptoPatentDataItem[];
  symbol: string;
};

export type StockUsptoPatentDataItem = {
  applicationNumber: string;
  companyFilingName: string[];
  description: string;
  filingDate: string;
  filingStatus: string;
  patentNumber: string;
  publicationDate: string;
  type: string;
  url: string;
};

export type StockIpoCalendarItem = {
  date: string;
  exchange: string;
  name: string;
  numberOfShares: number;
  price: string;
  status: string;
  symbol: string;
  totalSharesValue: number;
};

export type StockIpoCalendarResponse = { data: StockIpoCalendarItem[] };

export type StockMarketNewsItem = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

export type StockMarketNewsResponse = { data: StockMarketNewsItem[] };

export type StockMarketHolidayItem = {
  eventName: string;
  atDate: string;
  tradingHour: string;
};

export type StockMarketHolidayResponse = {
  data: StockMarketHolidayItem[];
  exchange: string;
  timezone: string;
};

export type StockMarketStatusResponse = {
  exchange: string;
  holiday: string | null;
  isOpen: boolean;
  session: string;
  timezone: string;
  t: number;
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
