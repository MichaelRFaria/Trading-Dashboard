import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  FinnhubCompanyBasicFinancialsResponseType,
  FinnhubCompanyNewsArrayItemType,
  FinnhubCompanyPeersResponseType,
  FinnhubEarningsCalendarAPIArrayItemType,
  FinnhubEPSAPIArrayItemType,
  FinnhubExchangeLookupDto,
  FinnhubFilingsArrayItemType,
  FinnhubInsiderSentimentArrayItemType,
  FinnhubInsiderTransactionsArrayItemType,
  FinnhubIpoCalendarAPIArrayItemType,
  FinnhubMarketHolidayArrayItemType,
  FinnhubPriceLookupDto,
  FinnhubPriceResponseDto,
  FinnhubReportedFinancialsArrayItemType,
  FinnhubStockLobbyingArrayItemType,
  FinnhubSymbolLookupDto,
  FinnhubUsaSpendingArrayItemType,
  FinnhubUsptoPatentArrayItemType,
} from '../dto/finnhub.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as process from 'process';
import { AxiosError } from 'axios';
import { CacheService } from './cache.service';

// rate limit: 60 API calls per minute (up to 30 calls per second)
@Injectable()
export class FinnhubService {
  constructor(
    private readonly httpService: HttpService,
    private readonly cacheService: CacheService,
  ) {}

  // method to retrieve basic information on a stock from Finnhub API
  async symbolLookup(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    return this.cacheService.getOrSet(
      `finnhub:symbol:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/search', {
            params: { q: symbol, token: process.env.FINNHUB_API_KEY },
          }),
        );

        const stockData = data.result.find((item) => item.symbol === symbol);
        if (!stockData) throw new NotFoundException(`${symbol} not found`);

        return {
          description: stockData.description,
          stock_symbol: stockData.symbol,
          type: stockData.type,
        };
      },
    );
  }

  async analystRecommendations(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    return this.cacheService.getOrSet(
      `finnhub:analyst:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get(
            'https://finnhub.io/api/v1/stock/recommendation',
            {
              params: { symbol: symbol, token: process.env.FINNHUB_API_KEY },
            },
          ),
        );

        //console.log(data);

        const recommendations = Array.isArray(data) ? data : [];
        const analystData = recommendations
          .filter((item) => item.symbol === symbol)
          .reduce(
            (latest, item) =>
              !latest || item.period > latest.period ? item : latest,
            undefined,
          );
        if (!analystData) throw new NotFoundException(`${symbol} not found`);

        return {
          strongBuy: analystData.strongBuy,
          buy: analystData.buy,
          hold: analystData.hold,
          strongSell: analystData.strongSell,
          sell: analystData.sell,
          period: analystData.period,
          symbol: analystData.symbol,
        };
      },
    );
  }

  // gives revenue and eps (actual and estimate) for past month and future (indefinite?) use for displaying future earnings
  async earningsCalendar(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const today = new Date();
    const fromDate = new Date(today);
    fromDate.setUTCMonth(fromDate.getUTCMonth() - 1);
    const toDate = new Date(today);
    toDate.setUTCFullYear(toDate.getUTCFullYear() + 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:earnings:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/calendar/earnings', {
            params: {
              from,
              to,
              symbol,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        //console.log(data);
        //console.log(data.earningsCalendar);

        const earnings: FinnhubEarningsCalendarAPIArrayItemType[] =
          Array.isArray(data.earningsCalendar) ? data.earningsCalendar : [];

        if (earnings.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return {
          data: earnings,
        };
      },
    );
  }

  // gives eps (actual and estimate) for the last 4 quarters, use for displaying historical eps
  async earningsSurprises(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:eps:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/earnings', {
            params: {
              symbol,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        //console.log(data);

        const eps: FinnhubEPSAPIArrayItemType[] = Array.isArray(data)
          ? data
          : [];

        if (eps.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return {
          data: eps,
        };
      },
    );
  }

  // gets insider sentiment data for US companies calculated using method discussed here (https://medium.com/@stock-api/finnhub-insiders-sentiment-analysis-cc43f9f64b3a).
  async insiderSentiment(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    const today = new Date();
    const fromDate = new Date(today);
    fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 2); // from the last 3 years (around 30 data points)
    const toDate = new Date(today);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:insider-sentiment:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get(
            'https://finnhub.io/api/v1/stock/insider-sentiment',
            {
              params: {
                symbol,
                from,
                to,
                token: process.env.FINNHUB_API_KEY,
              },
            },
          ),
        );

        //console.log(data);

        const sentiment: FinnhubInsiderSentimentArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];

        //console.log(sentiment);

        if (sentiment.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return {
          data: sentiment,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // gets insider transaction data for a company.
  async insiderTransactions(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:insider-transactions:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get(
            'https://finnhub.io/api/v1/stock/insider-transactions',
            {
              params: { symbol, token: process.env.FINNHUB_API_KEY },
            },
          ),
        );

        const transactions: FinnhubInsiderTransactionsArrayItemType[] =
          Array.isArray(data.data) ? data.data : [];

        if (transactions.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return {
          data: transactions,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // gets SEC filing data for a company.
  async filings(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:filings:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/filings', {
            params: { symbol, token: process.env.FINNHUB_API_KEY },
          }),
        );

        const filings: FinnhubFilingsArrayItemType[] = Array.isArray(data)
          ? data
          : [];

        if (filings.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return { data: filings };
      },
    );
  }

  // gets reported financial statements for a company.
  async financialsReported(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:financials-reported:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get(
            'https://finnhub.io/api/v1/stock/financials-reported',
            {
              params: { symbol, token: process.env.FINNHUB_API_KEY },
            },
          ),
        );

        const reports: FinnhubReportedFinancialsArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];

        if (reports.length === 0) {
          throw new NotFoundException(`${symbol} not found`);
        }

        return {
          cik: data.cik,
          data: reports,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // gets basic financial metrics and historical series for a company.
  async companyBasicFinancials(
    dto: FinnhubSymbolLookupDto,
  ): Promise<FinnhubCompanyBasicFinancialsResponseType> {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:company-basic-financials:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/metric', {
            params: {
              symbol,
              metric: 'all',
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        if (!data?.metric || Object.keys(data.metric).length === 0) {
          throw new NotFoundException(`${symbol} financial metrics not found`);
        }

        return {
          ...data,
          symbol: data.symbol ?? symbol,
        } as FinnhubCompanyBasicFinancialsResponseType;
      },
    );
  }

  // gets peer company symbols for a company.
  async companyPeers(
    dto: FinnhubSymbolLookupDto,
  ): Promise<FinnhubCompanyPeersResponseType> {
    const symbol = dto.stock_symbol.trim().toUpperCase();

    return this.cacheService.getOrSet(
      `finnhub:company-peers:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/peers', {
            params: { symbol, token: process.env.FINNHUB_API_KEY },
          }),
        );

        const peers: string[] = Array.isArray(data) ? data : [];

        if (peers.length === 0) {
          throw new NotFoundException(`${symbol} peers not found`);
        }

        return { data: peers };
      },
    );
  }

  // gets company news from the past month.
  async companyNews(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const toDate = new Date();
    const fromDate = new Date(toDate);
    fromDate.setUTCMonth(fromDate.getUTCMonth() - 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:company-news:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/company-news', {
            params: {
              symbol,
              from,
              to,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        const news: FinnhubCompanyNewsArrayItemType[] = Array.isArray(data)
          ? data
          : [];

        if (news.length === 0) {
          throw new NotFoundException(`${symbol} news not found`);
        }

        return { data: news };
      },
    );
  }

  // gets senate lobbying disclosures from the past year.
  async stockLobbying(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const toDate = new Date();
    const fromDate = new Date(toDate);
    fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:stock-lobbying:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/lobbying', {
            params: {
              symbol,
              from,
              to,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        const lobbying: FinnhubStockLobbyingArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];

        if (lobbying.length === 0) {
          throw new NotFoundException(`${symbol} lobbying data not found`);
        }

        return {
          data: lobbying,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // gets government contract data from the past year.
  async stockUsaSpending(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const toDate = new Date();
    const fromDate = new Date(toDate);
    fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:stock-usa-spending:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/usa-spending', {
            params: {
              symbol,
              from,
              to,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        const contracts: FinnhubUsaSpendingArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];

        if (contracts.length === 0) {
          throw new NotFoundException(
            `${symbol} government contracts not found`,
          );
        }

        return {
          data: contracts,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // gets patent data from the past year.
  async stockUsptoPatent(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const toDate = new Date();
    const fromDate = new Date(toDate);
    fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(
      `finnhub:stock-uspto-patent:${symbol}`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/stock/uspto-patent', {
            params: {
              symbol,
              from,
              to,
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        const patents: FinnhubUsptoPatentArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];

        if (patents.length === 0) {
          throw new NotFoundException(`${symbol} patent data not found`);
        }

        return {
          data: patents,
          symbol: data.symbol ?? symbol,
        };
      },
    );
  }

  // Gets recent and upcoming IPOs. (configured a time range of the last month and next month)
  async ipoCalendar() {
    const today = new Date();
    const fromDate = new Date(today);
    fromDate.setUTCMonth(fromDate.getUTCMonth() - 1);
    const toDate = new Date(today);
    toDate.setUTCMonth(toDate.getUTCMonth() + 1);
    const from = fromDate.toISOString().slice(0, 10);
    const to = toDate.toISOString().slice(0, 10);

    return this.cacheService.getOrSet(`finnhub:ipo`, 300_000, async () => {
      const { data } = await firstValueFrom(
        this.httpService.get('https://finnhub.io/api/v1/calendar/ipo', {
          params: {
            from,
            to,
            token: process.env.FINNHUB_API_KEY,
          },
        }),
      );

      //console.log(data);

      const ipoCalendar: FinnhubIpoCalendarAPIArrayItemType[] = Array.isArray(
        data.ipoCalendar,
      )
        ? data.ipoCalendar
        : [];

      //console.log(ipoCalendar);

      return { data: ipoCalendar };
    });
  }

  // Gets general market news.
  async marketNews() {
    return this.cacheService.getOrSet(
      `finnhub:market-news:general`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get('https://finnhub.io/api/v1/news', {
            params: {
              category: 'general',
              token: process.env.FINNHUB_API_KEY,
            },
          }),
        );

        const news: FinnhubCompanyNewsArrayItemType[] = Array.isArray(data)
          ? data
          : [];

        return { data: news };
      },
    );
  }

  // Gets US market holidays.
  async marketHoliday() {
    return this.cacheService.getOrSet(
      `finnhub:market-holiday:US`,
      300_000,
      async () => {
        const { data } = await firstValueFrom(
          this.httpService.get(
            'https://finnhub.io/api/v1/stock/market-holiday',
            {
              params: {
                exchange: 'US',
                token: process.env.FINNHUB_API_KEY,
              },
            },
          ),
        );

        const holidays: FinnhubMarketHolidayArrayItemType[] = Array.isArray(
          data.data,
        )
          ? data.data
          : [];
        return {
          data: holidays,
          exchange: data.exchange ?? 'US',
          timezone: data.timezone,
        };
      },
    );
  }

  // method to retrieve the price of a stock (from Finnhub API - does not check the cache)
  // used to get the most up-to-date price e.g. for trades
  // gets price from Finnhub API then updates cache
  async getLatestPrice(
    dto: FinnhubSymbolLookupDto,
  ): Promise<FinnhubPriceResponseDto> {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const { data } = await firstValueFrom(
      this.httpService.get('https://finnhub.io/api/v1/quote', {
        params: { symbol, token: process.env.FINNHUB_API_KEY },
      }),
    );

    if (!data || data.c == null || data.c == 0) {
      throw new NotFoundException(`${symbol} price data not found`);
    }

    const price: FinnhubPriceResponseDto = {
      current: data.c,
      change: data.d,
      percent_change: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      previous_close: data.pc,
    };

    await this.cacheService.set(`finnhub:price:${symbol}`, 60_000, price);
    return price;
  }

  // method to retrieve the price of a stock (from cache - in the case of a cache miss it will retrieve from Finnhub API)
  async getCachedPrice(
    dto: FinnhubPriceLookupDto,
  ): Promise<FinnhubPriceResponseDto> {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    const cached = await this.cacheService.get<FinnhubPriceResponseDto>(
      `finnhub:price:${symbol}`,
    );

    if (cached !== undefined) {
      return cached;
    } else {
      return await this.getLatestPrice({ stock_symbol: symbol });
    }
  }

  // method to retrieve the price of a stock from Finnhub API (only if the corresponding exchange is open)
  // used when making a trade
  async getPriceIfOpen(dto: FinnhubPriceLookupDto) {
    //console.log(dto.stock_symbol);

    const company = await this.companyProfile({
      stock_symbol: dto.stock_symbol,
    });

    //console.log(company);
    //console.log(company.country);

    const exchange = await this.marketStatus({
      exchange: company.country,
    });

    //console.log(exchange);

    if (!exchange.isOpen) {
      throw new BadRequestException(
        `${dto.stock_symbol} cannot be purchased as the ${company.exchange} exchange is currently closed.`,
      );
    }

    // get the latest price as we want up-to-date stock price when making a trade
    return this.getLatestPrice({ stock_symbol: dto.stock_symbol });
  }

  // method to retrieve company profile from Finnhub API
  async companyProfile(dto: FinnhubSymbolLookupDto) {
    const symbol = dto.stock_symbol.trim().toUpperCase();
    return this.cacheService.getOrSet(
      `finnhub:company-profile:${symbol}`,
      300_000,
      async () => {
        try {
          // make HTTP request to Finnhub API
          const { data } = await firstValueFrom(
            this.httpService.get('https://finnhub.io/api/v1/stock/profile2', {
              params: {
                symbol,
                token: process.env.FINNHUB_API_KEY,
              },
            }),
          );

          if (!data || data.country == null) {
            throw new NotFoundException(`${symbol} not found`);
          }

          return {
            country: data.country,
            currency: data.currency,
            exchange: data.exchange,
            ipo: data.ipo,
            marketCapitalization: data.marketCapitalization,
            name: data.name,
            phone: data.phone,
            shareOutstanding: data.shareOutstanding,
            ticker: data.ticker,
            weburl: data.weburl,
            logo: data.logo,
            finnhubIndustry: data.finnhubIndustry,
          };
        } catch (error) {
          if (error instanceof AxiosError) {
            if (error.response?.status === 403) {
              throw new ForbiddenException(
                `Access to company data for ${symbol} is restricted by Finnhub`,
              );
            }
          }

          throw error;
        }
      },
    );
  }

  // method to retrieve market status of a given exchange from Finnhub API
  async marketStatus(dto: FinnhubExchangeLookupDto) {
    const exchange = dto.exchange.trim().toUpperCase();
    return this.cacheService.getOrSet(
      `finnhub:market-status:${exchange}`,
      60_000,
      async () => {
        try {
          // make HTTP request to Finnhub API
          const { data } = await firstValueFrom(
            this.httpService.get(
              'https://finnhub.io/api/v1/stock/market-status',
              {
                params: {
                  exchange,
                  token: process.env.FINNHUB_API_KEY,
                },
              },
            ),
          );

          if (!data || data.exchange == null) {
            throw new NotFoundException(`${exchange} not found`);
          }

          return {
            exchange: data.exchange,
            holiday: data.holiday,
            isOpen: data.isOpen,
            session: data.session,
            timezone: data.timezone,
            t: data.t,
          };
        } catch (error) {
          if (error instanceof AxiosError) {
            if (error.response?.status === 403) {
              throw new ForbiddenException(
                `Access to market data for ${exchange} is restricted by Finnhub`,
              );
            }
          }

          throw error;
        }
      },
    );
  }
}
