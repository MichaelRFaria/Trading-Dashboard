import { CacheService } from './cache.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import process from 'process';
import {
  TwelvedataMarketDataTimeSeriesLookupDto,
  TwelveDataPriceResponseDto,
  TwelveDataPriceResponseMetadata,
  TwelveDataPriceResponseValue,
} from '../dto/twelvedata.dto';

@Injectable()
export class TwelvedataService {
  constructor(
    private readonly httpService: HttpService,
    private readonly cacheService: CacheService,
  ) {}

  // method to retrieve the price of a stock (from cache - in the case of a cache miss it will retrieve from TwelveData API)
  async getCachedPrice(
    dto: TwelvedataMarketDataTimeSeriesLookupDto,
  ): Promise<TwelveDataPriceResponseDto> {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const cached = await this.cacheService.get<TwelveDataPriceResponseDto>(
      `twelveData:price:${symbol}:${dto.interval}`,
    );

    if (cached !== undefined) {
      return cached;
    } else {
      return await this.getPrice(dto);
    }
  }

  // gets historical price data from TwelveData API then updates cache
  async getPrice(
    dto: TwelvedataMarketDataTimeSeriesLookupDto,
  ): Promise<TwelveDataPriceResponseDto> {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const { data } = await firstValueFrom(
      this.httpService.get('https://api.twelvedata.com/time_series', {
        params: {
          symbol: symbol,
          interval: dto.interval,
          outputsize: 5000, // for now get max output size of 5000 to cache as much data as possible in one api call - realistically can be tuned down if api usage allows it
          apikey: process.env.TWELVEDATA_API_KEY,
        },
      }),
    );

    if (!data || data.status == null) {
      throw new NotFoundException(`${symbol} price data not found`);
    }

    const meta: TwelveDataPriceResponseMetadata = {
      symbol: data.meta.symbol,
      interval: data.meta.interval,
      currency: data.meta.currency,
      exchange_timezone: data.meta.exchange_timezone,
      exchange: data.meta.exchange,
      mic_code: data.meta.mic_code,
      type: data.meta.type,
    };

    const values: TwelveDataPriceResponseValue[] = Array.isArray(data.values)
      ? data.values.map((value: TwelveDataPriceResponseValue) => ({
          datetime: value.datetime,
          open: value.open,
          high: value.high,
          low: value.low,
          close: value.close,
          volume: value.volume,
        }))
      : [];

    const priceData: TwelveDataPriceResponseDto = {
      meta: meta,
      values,
      status: data.status,
    };

    await this.cacheService.set(
      `twelveData:price:${symbol}:${data.meta.interval}`,
      300_000,
      priceData,
    );
    return priceData;
  }
}
