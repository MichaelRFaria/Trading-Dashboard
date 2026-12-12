import { IsString } from 'class-validator';

export class FinnhubSymbolLookupDto {
  @IsString()
  stock_symbol: string;
}

export class FinnhubPriceLookupDto extends FinnhubSymbolLookupDto {}

export class FinnhubExchangeLookupDto {
  @IsString()
  exchange: string;
}

export class FinnhubPriceResponseDto {
  current: number;
  change: number;
  percent_change: number;
  high: number;
  low: number;
  open: number;
  previous_close: number;
}

export class FinnhubEarningsCalendarAPIArrayItemType {
  date: string;
  epsActual: number;
  epsEstimate: number;
  hour: string;
  quarter: number;
  revenueActual: number;
  revenueEstimate: number;
  symbol: string;
  year: number;
}

export class FinnhubEPSAPIArrayItemType {
  actual: number;
  estimate: number;
  period: string;
  quarter: number;
  surprise: number;
  surprisePercent: number;
  symbol: string;
  year: number;
}

export class FinnhubInsiderSentimentArrayItemType {
  symbol: string;
  year: number;
  month: number;
  change: number;
  mspr: number;
}

export class FinnhubInsiderTransactionsArrayItemType {
  name: string;
  share: number;
  change: number;
  filingDate: string;
  transactionDate: string;
  transactionCode: string;
  transactionPrice: number;
}

export class FinnhubFilingsArrayItemType {
  accessNumber: string;
  symbol: string;
  cik: string;
  form: string;
  filedDate: string;
  acceptedDate: string;
  reportUrl: string;
  filingUrl: string;
}

export class FinnhubReportedFinancialsArrayItemType {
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
    bs: Record<string, number>;
    cf: Record<string, number>;
    ic: Record<string, number>;
  };
}

export class FinnhubMetricSeriesItemType {
  period: string;
  v: number;
}

export class FinnhubCompanyBasicFinancialsResponseType {
  series: Record<string, Record<string, FinnhubMetricSeriesItemType[]>>;
  metric: Record<string, number | string | null>;
  metricType: string;
  symbol: string;
}

export class FinnhubCompanyPeersResponseType {
  data: string[];
}

export class FinnhubStockLobbyingArrayItemType {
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
}

export class FinnhubUsaSpendingArrayItemType {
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
}

export class FinnhubUsptoPatentArrayItemType {
  applicationNumber: string;
  companyFilingName: string[];
  description: string;
  filingDate: string;
  filingStatus: string;
  patentNumber: string;
  publicationDate: string;
  type: string;
  url: string;
}

export class FinnhubIpoCalendarAPIArrayItemType {
  date: string;
  exchange: string;
  name: string;
  numberOfShares: number;
  price: string;
  status: string;
  symbol: string;
  totalSharesValue: number;
}

export class FinnhubCompanyNewsArrayItemType {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export class FinnhubMarketHolidayArrayItemType {
  eventName: string;
  atDate: string;
  tradingHour: string;
}
