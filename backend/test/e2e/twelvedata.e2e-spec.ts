import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/modules/app.module';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';
import { CacheService } from '../../src/services/cache.service';

describe('Twelvedata', () => {
  let app: INestApplication;
  let agent: ReturnType<typeof request.agent>;
  let httpGet: jest.SpyInstance;
  let cacheService: CacheService;


  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();

    httpGet = jest.spyOn(app.get(HttpService), 'get');
    cacheService = app.get(CacheService);

    app.use(cookieParser());

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
    await cacheService.clearAll();

    // agent for cookie persistence (all watchlist endpoints are protected by AuthGuard)
    agent = request.agent(app.getHttpServer());

    await agent
      .post('/auth/login')
      .send({
        email: 'test-user-finnhub@email.com',
        password: 'testtest1!',
      })
      .expect(200);
  });

  beforeEach(async () => {
    await cacheService.clearAll();
    httpGet.mockReset();
  });

  it('returns normalized Twelve Data price data and requests the maximum output size', async () => {
    const apiResponse = {
      status: 'ok',
      meta: {
        symbol: 'AAPL',
        interval: '1day',
        currency: 'USD',
        exchange_timezone: 'America/New_York',
        exchange: 'NASDAQ',
        mic_code: 'XNGS',
        type: 'Common Stock',
      },
      values: [
        {
          datetime: '2024-01-02',
          open: '185.00',
          high: '188.00',
          low: '183.00',
          close: '187.00',
          volume: '50000',
          ignored: 'field',
        },
      ],
    };
    httpGet.mockReturnValueOnce(of({ data: apiResponse }));

    const response = await agent
      .get('/twelvedata/time-series')
      .query({ stock_symbol: ' aapl ', interval: '1day' })
      .expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      meta: apiResponse.meta,
      values: [
        {
          datetime: '2024-01-02',
          open: '185.00',
          high: '188.00',
          low: '183.00',
          close: '187.00',
          volume: '50000',
        },
      ],
    });
    expect(httpGet).toHaveBeenCalledWith(
      'https://api.twelvedata.com/time_series',
      expect.objectContaining({
        params: expect.objectContaining({
          symbol: 'AAPL',
          interval: '1day',
          outputsize: 5000,
        }),
      }),
    );
  });

  afterAll(async () => {
    await request(app.getHttpServer()).post('/auth/logout'); // backup

    await app.close();
  });
});
