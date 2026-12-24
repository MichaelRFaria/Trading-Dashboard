import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/modules/app.module';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { HttpService } from '@nestjs/axios';
import { CacheService } from '../../src/services/cache.service';
import { of } from 'rxjs';

describe('Finnhub', () => {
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

  it('returns matching stock information', async () => {
    httpGet.mockReturnValueOnce(
      of({
        data: {
          result: [
            {
              description: 'APPLE INC',
              symbol: 'AAPL',
              type: 'Common Stock',
            },
          ],
        },
      }),
    );

    await agent
      .get('/finnhub/symbol-lookup')
      .query({ stock_symbol: 'AAPL' })
      .expect(200)
      .expect({
        description: 'APPLE INC',
        stock_symbol: 'AAPL',
        type: 'Common Stock',
      });
    expect(httpGet).toHaveBeenCalledWith(
      'https://finnhub.io/api/v1/search',
      expect.objectContaining({
        params: expect.objectContaining({ q: 'AAPL' }),
      }),
    );
  });

  it('returns 404 when no matching stock is found', async () => {
    httpGet.mockReturnValueOnce(of({ data: { result: [] } }));

    await agent
      .get('/finnhub/symbol-lookup')
      .query({ stock_symbol: 'NON-EXISTENT' })
      .expect(404)
      .expect({
        message: 'NON-EXISTENT not found',
        error: 'Not Found',
        statusCode: 404,
      });
  });

  it('returns the stock price fields', async () => {
    httpGet.mockReturnValueOnce(
      of({
        data: { c: 187, d: 2, dp: 1.08, h: 188, l: 183, o: 185, pc: 185 },
      }),
    );

    const response = await agent
      .get('/finnhub/price')
      .query({ stock_symbol: 'AAPL' })
      .expect(200);

    expect(response.body).toEqual({
      current: 187,
      change: 2,
      percent_change: 1.08,
      high: 188,
      low: 183,
      open: 185,
      previous_close: 185,
    });
    expect(httpGet).toHaveBeenCalledWith(
      'https://finnhub.io/api/v1/quote',
      expect.objectContaining({
        params: expect.objectContaining({ symbol: 'AAPL' }),
      }),
    );
  });

  it('returns 404 when Finnhub has no stock price', async () => {
    httpGet.mockReturnValueOnce(
      of({ data: { c: 0, d: null, dp: null, h: 0, l: 0, o: 0, pc: 0 } }),
    );

    await agent
      .get('/finnhub/price')
      .query({ stock_symbol: 'NON-EXISTENT' })
      .expect(404)
      .expect({
        message: 'NON-EXISTENT price data not found',
        error: 'Not Found',
        statusCode: 404,
      });
  });

  afterAll(async () => {
    await request(app.getHttpServer()).post('/auth/logout');
    await app.close();
  });
});
