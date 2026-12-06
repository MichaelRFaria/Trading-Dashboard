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
