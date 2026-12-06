import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  FinnhubPriceLookupDto,
  FinnhubSymbolLookupDto,
} from '../dto/finnhub.dto';
import { FinnhubService } from '../services/finnhub.service';
import { AuthGuard } from '../guards/auth.guard';

// rate limit: 60 API calls per minute (up to 30 calls per second)
@Controller('finnhub')
export class FinnhubController {
  constructor(private readonly finnHubService: FinnhubService) {}

  // endpoint for performing a basic information lookup on a stock using Finnhub API
  @UseGuards(AuthGuard)
  @Get('symbol-lookup')
  async symbolLookup(@Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto) {
    return this.finnHubService.symbolLookup(finnHubSymbolLookupDto);
  }

  // endpoint for getting the latest analyst recommendation trends for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('analyst-recommendations')
  async analystRecommendations(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.analystRecommendations(finnHubSymbolLookupDto);
  }

  // endpoint for getting the historical (1 month) and coming earnings release for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('earnings-calendar')
  async earningsCalendar(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.earningsCalendar(finnHubSymbolLookupDto);
  }

  // endpoint for getting the historical (4 quarters) eps surprises for a company using Finnhub API
  @UseGuards(AuthGuard)
  @Get('eps-surprises')
  async earningsSurprises(
    @Query() finnHubSymbolLookupDto: FinnhubSymbolLookupDto,
  ) {
    return this.finnHubService.earningsSurprises(finnHubSymbolLookupDto);
  }

  // endpoint for getting the price of a stock using Finnhub API
  @UseGuards(AuthGuard)
  @Get('price')
  async getPrice(@Query() finnhubPriceLookupDto: FinnhubPriceLookupDto) {
    return this.finnHubService.getCachedPrice(finnhubPriceLookupDto);
  }
}
