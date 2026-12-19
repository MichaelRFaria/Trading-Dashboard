import { IsString } from 'class-validator';

export class TwelvedataMarketDataTimeSeriesLookupDto {
  @IsString()
  stock_symbol: string;

  @IsString()
  interval: '1min' | '1h' | '1day' | '1week' | '1month';
}

export class TwelveDataPriceResponseDto {
  meta: TwelveDataPriceResponseMetadata;
  values: TwelveDataPriceResponseValue[];
  status: string;
}

export class TwelveDataPriceResponseMetadata {
  symbol: string;
  interval: string;
  currency: string;
  exchange_timezone: string;
  exchange: string;
  mic_code: string;
  type: string;
}

export class TwelveDataPriceResponseValue {
  datetime: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}
